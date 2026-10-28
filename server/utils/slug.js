import slugify from 'slugify';
import Question from '../models/Question.js';

export async function generateUniqueSlug(title) {
  const baseSlug = slugify(title, { lower: true, strict: true, trim: true }) || 'question';
  
  // Find all slugs that match baseSlug or baseSlug-<number>
  const existingWithBase = await Question.find({
    slug: new RegExp(`^${baseSlug}(-[0-9]+)?$`, 'i')
  }).select('slug');

  if (existingWithBase.length === 0) {
    return baseSlug;
  }

  const existingSlugs = new Set(existingWithBase.map(q => q.slug));
  let counter = 2;
  while (existingSlugs.has(`${baseSlug}-${counter}`)) {
    counter++;
  }
  return `${baseSlug}-${counter}`;
}
