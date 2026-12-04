import { db } from '../config/db.js';

const parseJSON = (value, fallback) => {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
};

const normalizeCampaign = (row) => row ? {
  _id: row.id,
  id: row.id,
  userId: row.user_id,
  productData: parseJSON(row.product_data, {}),
  model: row.model,
  result: parseJSON(row.result, {}),
  bannerUrls: parseJSON(row.banner_urls, []),
  adCopy: parseJSON(row.ad_copy, null),
  emailCopy: parseJSON(row.email_copy, null),
  createdAt: row.created_at
} : null;

const Campaign = {
  create: async ({ userId, productData, model, result, bannerUrls, adCopy, emailCopy }) => {
    const info = db.prepare(`
      INSERT INTO campaigns (user_id, product_data, model, result, banner_urls, ad_copy, email_copy)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      Number(userId),
      JSON.stringify(productData),
      model,
      JSON.stringify(result),
      JSON.stringify(bannerUrls || []),
      adCopy ? JSON.stringify(adCopy) : null,
      emailCopy ? JSON.stringify(emailCopy) : null
    );
    return normalizeCampaign(db.prepare('SELECT * FROM campaigns WHERE id = ?').get(info.lastInsertRowid));
  },

  find: ({ userId }) => ({
    sort: () => ({
      limit: (count) => ({
        select: async () => db.prepare(`
          SELECT id, product_data, model, created_at
          FROM campaigns
          WHERE user_id = ?
          ORDER BY created_at DESC
          LIMIT ?
        `).all(Number(userId), count).map((row) => ({
          _id: row.id,
          id: row.id,
          productData: parseJSON(row.product_data, {}),
          model: row.model,
          createdAt: row.created_at
        }))
      })
    })
  }),

  findOne: async ({ _id, userId }) => normalizeCampaign(db.prepare(`
    SELECT * FROM campaigns WHERE id = ? AND user_id = ?
  `).get(Number(_id), Number(userId)))
};

export default Campaign;
