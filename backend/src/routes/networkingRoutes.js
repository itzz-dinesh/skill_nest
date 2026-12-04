import crypto from 'crypto';
import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { sanitizeString } from '../middleware/errorHandler.js';
import { createNotification, localStore } from '../services/dataStore.js';
import { computeSkillMatch } from '../services/matchingService.js';

const router = express.Router();

// 8.1 & 8.3 Posts (Feed + CRUD + Likes, Comments, Save)
router.get('/posts', requireAuth, (req, res) => {
  const q = sanitizeString(req.query.q || '', 120).toLowerCase();
  const category = sanitizeString(req.query.category || '', 40);
  const savedOnly = req.query.saved === 'true';

  const db = localStore.read();
  const settings = db.user_settings.find((s) => s.user_id === req.user.id);
  const blocked = new Set(settings?.blocked_user_ids || []);

  const posts = db.posts
    .filter((p) => !p.is_flagged && !blocked.has(p.owner))
    .filter((p) => !category || p.category === category)
    .filter((p) => !savedOnly || (p.saves || []).includes(req.user.id))
    .filter((p) => {
      if (!q) return true;
      const author = db.profiles.find((u) => u.id === p.owner);
      return (
        p.body.toLowerCase().includes(q) ||
        (p.hashtags || []).some((h) => h.toLowerCase().includes(q)) ||
        (author?.name || '').toLowerCase().includes(q)
      );
    })
    .map((p) => {
      const author = db.profiles.find((u) => u.id === p.owner);
      return {
        ...p,
        author: author
          ? {
              id: author.id,
              name: author.name,
              headline: author.headline,
              hub: author.hub,
              avatar_url: author.avatar_url,
            }
          : { id: p.owner, name: 'Skill Nest Member', headline: '' },
        likesCount: (p.likes || []).length,
        likedByMe: (p.likes || []).includes(req.user.id),
        savedByMe: (p.saves || []).includes(req.user.id),
        comments: (p.comments || []).map((c) => {
          const commenter = db.profiles.find((u) => u.id === c.user_id);
          return { ...c, authorName: commenter?.name || 'Member' };
        }),
      };
    });

  return res.json({ posts });
});

router.post('/posts', requireAuth, (req, res) => {
  const body = sanitizeString(req.body?.body, 4000);
  if (!body) return res.status(400).json({ error: 'Post content is required' });
  const category = ['update', 'achievement', 'project', 'course', 'job', 'article'].includes(req.body?.category)
    ? req.body.category
    : 'update';
  const hashtags = Array.isArray(req.body?.hashtags)
    ? req.body.hashtags
    : String(req.body?.hashtags || '')
        .split(/[\s,]+/)
        .map((h) => h.replace(/^#/, '').trim().toLowerCase())
        .filter(Boolean);

  const post = localStore.mutate((db) => {
    const now = new Date().toISOString();
    const item = {
      id: crypto.randomUUID(),
      owner: req.user.id,
      category,
      body,
      image_url: sanitizeString(req.body?.image_url || '', 250000),
      hashtags: [...new Set(hashtags)].slice(0, 12),
      likes: [],
      saves: [],
      comments: [],
      is_flagged: false,
      is_demo: false,
      created_at: now,
      updated_at: now,
    };
    db.posts.unshift(item);
    return item;
  });

  return res.status(201).json({ post });
});

router.put('/posts/:id', requireAuth, (req, res) => {
  const body = sanitizeString(req.body?.body, 4000);
  if (!body) return res.status(400).json({ error: 'Post content is required' });
  const updated = localStore.mutate((db) => {
    const item = db.posts.find((p) => p.id === req.params.id && p.owner === req.user.id);
    if (!item) return null;
    item.body = body;
    if (req.body.category) item.category = req.body.category;
    item.updated_at = new Date().toISOString();
    return item;
  });
  if (!updated) return res.status(404).json({ error: 'Post not found or unauthorized' });
  return res.json({ post: updated });
});

router.delete('/posts/:id', requireAuth, (req, res) => {
  const removed = localStore.mutate((db) => {
    const before = db.posts.length;
    db.posts = db.posts.filter((p) => !(p.id === req.params.id && (p.owner === req.user.id || req.profile?.role === 'admin')));
    return db.posts.length < before;
  });
  if (!removed) return res.status(404).json({ error: 'Post not found or unauthorized' });
  return res.json({ deleted: true });
});

router.post('/posts/:id/like', requireAuth, (req, res) => {
  const result = localStore.mutate((db) => {
    const post = db.posts.find((p) => p.id === req.params.id);
    if (!post) return null;
    post.likes = post.likes || [];
    const idx = post.likes.indexOf(req.user.id);
    if (idx !== -1) {
      post.likes.splice(idx, 1);
      return { liked: false, likesCount: post.likes.length };
    }
    post.likes.push(req.user.id);
    if (post.owner !== req.user.id) {
      createNotification(db, {
        userId: post.owner,
        type: 'post_like',
        title: `${req.profile?.name || 'Someone'} liked your post`,
        body: post.body.slice(0, 80),
        link: 'home',
      });
    }
    return { liked: true, likesCount: post.likes.length };
  });
  if (!result) return res.status(404).json({ error: 'Post not found' });
  return res.json(result);
});

router.post('/posts/:id/save', requireAuth, (req, res) => {
  const result = localStore.mutate((db) => {
    const post = db.posts.find((p) => p.id === req.params.id);
    if (!post) return null;
    post.saves = post.saves || [];
    const idx = post.saves.indexOf(req.user.id);
    if (idx !== -1) {
      post.saves.splice(idx, 1);
      return { saved: false };
    }
    post.saves.push(req.user.id);
    return { saved: true };
  });
  if (!result) return res.status(404).json({ error: 'Post not found' });
  return res.json(result);
});

router.post('/posts/:id/comments', requireAuth, (req, res) => {
  const body = sanitizeString(req.body?.body, 1500);
  if (!body) return res.status(400).json({ error: 'Comment text is required' });
  const result = localStore.mutate((db) => {
    const post = db.posts.find((p) => p.id === req.params.id);
    if (!post) return null;
    post.comments = post.comments || [];
    const comment = {
      id: crypto.randomUUID(),
      user_id: req.user.id,
      body,
      created_at: new Date().toISOString(),
    };
    post.comments.push(comment);
    if (post.owner !== req.user.id) {
      createNotification(db, {
        userId: post.owner,
        type: 'post_comment',
        title: `${req.profile?.name || 'Someone'} commented on your post`,
        body: body.slice(0, 80),
        link: 'home',
      });
    }
    return { comment: { ...comment, authorName: req.profile?.name || 'Member' } };
  });
  if (!result) return res.status(404).json({ error: 'Post not found' });
  return res.status(201).json(result);
});

// 8.5 Connections & AI Suggested Connections
router.get('/connections', requireAuth, (req, res) => {
  const db = localStore.read();
  const myId = req.user.id;
  const mine = db.connections
    .filter((c) => c.requester_id === myId || c.addressee_id === myId)
    .map((c) => {
      const otherId = c.requester_id === myId ? c.addressee_id : c.requester_id;
      const other = db.profiles.find((p) => p.id === otherId);
      return {
        ...c,
        direction: c.requester_id === myId ? 'outgoing' : 'incoming',
        peer: other
          ? { id: other.id, name: other.name, headline: other.headline, hub: other.hub, city: other.city, skills: other.skills }
          : null,
      };
    })
    .filter((c) => c.peer);

  return res.json({ connections: mine });
});

router.get('/connections/suggestions', requireAuth, (req, res) => {
  const db = localStore.read();
  const myId = req.user.id;
  const me = db.profiles.find((p) => p.id === myId);
  const existingPeerIds = new Set(
    db.connections
      .filter((c) => c.requester_id === myId || c.addressee_id === myId)
      .map((c) => (c.requester_id === myId ? c.addressee_id : c.requester_id))
  );
  const settings = db.user_settings.find((s) => s.user_id === myId);
  const blocked = new Set(settings?.blocked_user_ids || []);

  const suggestions = db.profiles
    .filter((p) => p.id !== myId && !p.is_suspended && p.profile_visibility !== 'private' && !existingPeerIds.has(p.id) && !blocked.has(p.id))
    .map((p) => {
      const overlap = computeSkillMatch(me?.skills || [], p.skills || []);
      return {
        id: p.id,
        name: p.name,
        headline: p.headline,
        hub: p.hub,
        city: p.city,
        company: p.company,
        skills: p.skills,
        sharedSkills: overlap.matchedSkills,
        reason:
          overlap.matchedSkills.length > 0
            ? `Shares skills: ${overlap.matchedSkills.slice(0, 3).join(', ')}`
            : p.hub === 'business'
              ? 'Active recruiter / business partner on Skill Nest'
              : 'Active Skill Nest community member',
      };
    })
    .sort((a, b) => b.sharedSkills.length - a.sharedSkills.length);

  return res.json({ suggestions });
});

router.post('/connections/request', requireAuth, (req, res) => {
  const addresseeId = req.body?.userId;
  if (!addresseeId || addresseeId === req.user.id) {
    return res.status(400).json({ error: 'Valid target userId is required' });
  }
  const result = localStore.mutate((db) => {
    const target = db.profiles.find((p) => p.id === addresseeId && !p.is_suspended);
    if (!target) return { status: 404, error: 'User not found' };
    const dup = db.connections.find(
      (c) =>
        (c.requester_id === req.user.id && c.addressee_id === addresseeId) ||
        (c.requester_id === addresseeId && c.addressee_id === req.user.id)
    );
    if (dup) return { status: 409, error: 'Connection or request already exists' };
    const now = new Date().toISOString();
    const conn = {
      id: crypto.randomUUID(),
      requester_id: req.user.id,
      addressee_id: addresseeId,
      status: 'pending',
      is_following: true,
      created_at: now,
      updated_at: now,
    };
    db.connections.unshift(conn);
    createNotification(db, {
      userId: addresseeId,
      type: 'connection_request',
      title: `New connection request from ${req.profile?.name || 'Member'}`,
      body: req.profile?.headline || 'Wants to connect with you on Skill Nest.',
      link: 'connections',
    });
    return { status: 201, connection: conn };
  });
  if (result.error) return res.status(result.status).json({ error: result.error });
  return res.status(201).json({ connection: result.connection });
});

router.post('/connections/:id/respond', requireAuth, (req, res) => {
  const decision = req.body?.decision === 'accepted' ? 'accepted' : req.body?.decision === 'declined' ? 'declined' : null;
  if (!decision) return res.status(400).json({ error: 'Decision must be accepted or declined' });

  const result = localStore.mutate((db) => {
    const conn = db.connections.find((c) => c.id === req.params.id && c.addressee_id === req.user.id);
    if (!conn) return { status: 404, error: 'Connection request not found' };
    conn.status = decision;
    conn.updated_at = new Date().toISOString();
    if (decision === 'accepted') {
      createNotification(db, {
        userId: conn.requester_id,
        type: 'connection_accepted',
        title: `${req.profile?.name || 'Member'} accepted your connection`,
        body: 'You can now message each other directly.',
        link: 'connections',
      });
    }
    return { status: 200, connection: conn };
  });
  if (result.error) return res.status(result.status).json({ error: result.error });
  return res.json({ connection: result.connection });
});

router.delete('/connections/:id', requireAuth, (req, res) => {
  const removed = localStore.mutate((db) => {
    const before = db.connections.length;
    db.connections = db.connections.filter(
      (c) => !(c.id === req.params.id && (c.requester_id === req.user.id || c.addressee_id === req.user.id))
    );
    return db.connections.length < before;
  });
  if (!removed) return res.status(404).json({ error: 'Connection not found' });
  return res.json({ deleted: true });
});

// 8.2 Messaging
router.get('/messages/conversations', requireAuth, (req, res) => {
  const db = localStore.read();
  const myId = req.user.id;
  const settings = db.user_settings.find((s) => s.user_id === myId);
  const blocked = new Set(settings?.blocked_user_ids || []);

  const conversations = db.conversations
    .filter((c) => c.member_ids.includes(myId))
    .map((c) => {
      const peerId = c.member_ids.find((id) => id !== myId) || myId;
      if (blocked.has(peerId)) return null;
      const peer = db.profiles.find((p) => p.id === peerId);
      const msgs = db.messages.filter((m) => m.conversation_id === c.id);
      const last = msgs[msgs.length - 1] || null;
      const unreadCount = msgs.filter((m) => m.sender_id !== myId && !m.is_read).length;
      return {
        ...c,
        peer: peer ? { id: peer.id, name: peer.name, headline: peer.headline, hub: peer.hub } : { id: peerId, name: 'Member', headline: '' },
        lastMessage: last,
        unreadCount,
      };
    })
    .filter(Boolean)
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

  return res.json({ conversations });
});

router.get('/messages/conversations/:id', requireAuth, (req, res) => {
  const result = localStore.mutate((db) => {
    const conv = db.conversations.find((c) => c.id === req.params.id && c.member_ids.includes(req.user.id));
    if (!conv) return null;
    const msgs = db.messages.filter((m) => m.conversation_id === conv.id);
    for (const m of msgs) {
      if (m.sender_id !== req.user.id) m.is_read = true;
    }
    return { conversation: conv, messages: msgs };
  });
  if (!result) return res.status(404).json({ error: 'Conversation not found' });
  return res.json(result);
});

router.post('/messages/send', requireAuth, (req, res) => {
  const recipientId = req.body?.recipientId;
  const body = sanitizeString(req.body?.body || '', 2000);
  const attachmentUrl = sanitizeString(req.body?.attachment_url || '', 250000);
  const attachmentName = sanitizeString(req.body?.attachment_name || '', 160);

  if (!recipientId || (!body && !attachmentUrl)) {
    return res.status(400).json({ error: 'Recipient and message content or attachment are required' });
  }

  const result = localStore.mutate((db) => {
    const recipient = db.profiles.find((p) => p.id === recipientId && !p.is_suspended);
    if (!recipient) return { status: 404, error: 'Recipient not found' };

    const recipSettings = db.user_settings.find((s) => s.user_id === recipientId);
    if ((recipSettings?.blocked_user_ids || []).includes(req.user.id)) {
      return { status: 403, error: 'You cannot message this user' };
    }
    const isConnected = db.connections.some(
      (c) =>
        c.status === 'accepted' &&
        ((c.requester_id === req.user.id && c.addressee_id === recipientId) ||
          (c.requester_id === recipientId && c.addressee_id === req.user.id))
    );
    const isRecruiterReply = req.profile?.hub === 'business' || recipient.hub === 'business';
    if (recipSettings?.messaging_permission === 'connections' && !isConnected && !isRecruiterReply) {
      return { status: 403, error: 'Recipient accepts messages from accepted connections only' };
    }

    let conv = db.conversations.find(
      (c) => c.member_ids.includes(req.user.id) && c.member_ids.includes(recipientId)
    );
    const now = new Date().toISOString();
    if (!conv) {
      conv = { id: crypto.randomUUID(), member_ids: [req.user.id, recipientId], created_at: now, updated_at: now };
      db.conversations.unshift(conv);
    } else {
      conv.updated_at = now;
    }

    const msg = {
      id: crypto.randomUUID(),
      conversation_id: conv.id,
      sender_id: req.user.id,
      body,
      attachment_url: attachmentUrl,
      attachment_name: attachmentName,
      is_read: false,
      created_at: now,
    };
    db.messages.push(msg);

    createNotification(db, {
      userId: recipientId,
      type: 'new_message',
      title: `New message from ${req.profile?.name || 'Member'}`,
      body: body.slice(0, 80) || `Sent attachment: ${attachmentName}`,
      link: 'message',
    });

    return { status: 201, conversation: conv, message: msg };
  });

  if (result.error) return res.status(result.status).json({ error: result.error });
  return res.status(201).json({ conversation: result.conversation, message: result.message });
});

// 13. Notifications
router.get('/notifications', requireAuth, (req, res) => {
  const db = localStore.read();
  const notifications = db.notifications.filter((n) => n.user_id === req.user.id).slice(0, 50);
  const unreadCount = notifications.filter((n) => !n.is_read).length;
  return res.json({ notifications, unreadCount });
});

router.post('/notifications/:id/read', requireAuth, (req, res) => {
  localStore.mutate((db) => {
    const n = db.notifications.find((x) => x.id === req.params.id && x.user_id === req.user.id);
    if (n) n.is_read = true;
  });
  return res.json({ ok: true });
});

router.post('/notifications/read-all', requireAuth, (req, res) => {
  localStore.mutate((db) => {
    for (const n of db.notifications) {
      if (n.user_id === req.user.id) n.is_read = true;
    }
  });
  return res.json({ ok: true });
});

// Block & Report
router.post('/users/:id/block', requireAuth, (req, res) => {
  if (req.params.id === req.user.id) return res.status(400).json({ error: 'Cannot block yourself' });
  const result = localStore.mutate((db) => {
    const s = db.user_settings.find((x) => x.user_id === req.user.id);
    if (!s) return { blocked: false };
    s.blocked_user_ids = s.blocked_user_ids || [];
    const idx = s.blocked_user_ids.indexOf(req.params.id);
    if (idx !== -1) {
      s.blocked_user_ids.splice(idx, 1);
      return { blocked: false };
    }
    s.blocked_user_ids.push(req.params.id);
    return { blocked: true };
  });
  return res.json(result);
});

router.post('/reports', requireAuth, (req, res) => {
  const { targetType, targetId, reason } = req.body || {};
  if (!['post', 'job', 'user', 'message'].includes(targetType) || !targetId || !sanitizeString(reason, 500)) {
    return res.status(400).json({ error: 'Valid targetType, targetId, and reason are required' });
  }
  const report = localStore.mutate((db) => {
    const item = {
      id: crypto.randomUUID(),
      reporter_id: req.user.id,
      target_type: targetType,
      target_id: targetId,
      reason: sanitizeString(reason, 500),
      status: 'open',
      admin_notes: '',
      created_at: new Date().toISOString(),
    };
    db.reports.unshift(item);
    return item;
  });
  return res.status(201).json({ report });
});

export default router;
