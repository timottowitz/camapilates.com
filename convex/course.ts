// The daily session videos. The first days are free to everyone; the rest are handed out only to a
// signed-in buyer of the course, so their addresses never reach anyone else.
import { v } from 'convex/values';
import { internalMutation, query, type QueryCtx } from './_generated/server';
import { sessionEmail } from './memberAccess';
import course from '../src/content/online-course.json';
import daily from '../src/content/daily-sessions.json';

const COURSE_PLAN = 'plan_YzaZpRKnkEZ63';

const FREE = new Set([
  ...daily.days.slice(0, daily.freeDays).flatMap((day) => day.lessons),
  ...course.previews.map((preview) => preview.id),
]);

async function boughtCourse(ctx: QueryCtx, session: string) {
  const email = await sessionEmail(ctx, session);
  if (!email) return false;
  const payments = await ctx.db.query('whopPayments').withIndex('by_email', (q) => q.eq('email', email)).collect();
  return payments.some((p) => p.planId === COURSE_PLAN && p.paymentStatus === 'completed');
}

export const videos = query({
  args: { session: v.optional(v.string()) },
  handler: async (ctx, { session }) => {
    const buyer = session ? await boughtCourse(ctx, session) : false;
    const lessons: Record<string, { poster: string | null; video: string | null }> = {};
    for (const row of await ctx.db.query('courseVideos').collect()) {
      lessons[row.lessonId] = {
        poster: await ctx.storage.getUrl(row.posterId),
        video: buyer || FREE.has(row.lessonId) ? await ctx.storage.getUrl(row.videoId) : null,
      };
    }
    return { buyer, lessons };
  },
});

export const save = internalMutation({
  args: { lessonId: v.string(), videoId: v.id('_storage'), posterId: v.id('_storage') },
  handler: async (ctx, args) => {
    const row = await ctx.db.query('courseVideos').withIndex('by_lesson', (q) => q.eq('lessonId', args.lessonId)).unique();
    if (row) await ctx.db.patch(row._id, args);
    else await ctx.db.insert('courseVideos', args);
  },
});
