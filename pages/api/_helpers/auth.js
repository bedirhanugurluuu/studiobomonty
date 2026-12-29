import { createClient } from '@supabase/supabase-js';

function getBearerToken(req) {
  const header = req.headers.authorization || req.headers.Authorization || '';
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) {
    return null;
  }
  const token = header.slice(7).trim();
  return token || null;
}

function getAnonClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error('Missing Supabase environment variables');
  }
  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function requireAdmin(req, res) {
  const token = getBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Unauthorized' });
    return null;
  }

  try {
    const supabase = getAnonClient();
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return null;
    }
    return data.user;
  } catch (error) {
    console.error('Admin auth error:', error);
    res.status(500).json({ error: 'Authentication failed' });
    return null;
  }
}

export async function requireCronOrAdmin(req, res) {
  const cronSecret = process.env.CRON_SECRET;
  const token = getBearerToken(req);

  if (cronSecret && token && token === cronSecret) {
    return { type: 'cron' };
  }

  const user = await requireAdmin(req, res);
  if (!user) return null;
  return { type: 'admin', user };
}

export function sanitizeUploadFileName(fileName) {
  if (typeof fileName !== 'string') return null;
  const baseName = fileName.split(/[/\\]/).pop() || '';
  const cleaned = baseName.replace(/[^a-zA-Z0-9._-]/g, '');
  if (!cleaned || cleaned === '.' || cleaned === '..') return null;
  return cleaned;
}
