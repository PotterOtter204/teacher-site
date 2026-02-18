import { quizItems } from './canada-geo-v1';

const INITIAL_POOL_SIZE = 4;
const NEW_ITEMS_EVERY = 3;

export function initSession(existingProgress) {
  if (existingProgress) {
    return existingProgress;
  }
  // Fresh session: pick 4 random items
  const shuffled = [...quizItems].sort(() => Math.random() - 0.5);
  const initial = shuffled.slice(0, INITIAL_POOL_SIZE).map((i) => i.id);
  return {
    itemScores: Object.fromEntries(initial.map((id) => [id, 0.0])),
    seenItems: initial,
    completedItems: [],
    correctCount: 0,
    sessionStartedAt: new Date().toISOString(),
  };
}

export function selectNextItem(progress, lastItemId) {
  const { itemScores, seenItems, completedItems } = progress;
  // Pool = seen items NOT yet completed, prefer not repeating the last item
  const pool = seenItems.filter((id) => !completedItems.includes(id));
  if (pool.length === 0) return null;

  // Weighted random selection (weight = 1 - score)
  const weights = pool.map((id) => Math.max(0.05, 1 - (itemScores[id] ?? 0)));
  const total = weights.reduce((a, b) => a + b, 0);
  let rand = Math.random() * total;

  // Avoid repeating the same item if there are alternatives
  const avoidRepeat = pool.length > 1 ? lastItemId : null;
  for (let i = 0; i < pool.length; i++) {
    if (pool[i] === avoidRepeat) continue;
    rand -= weights[i];
    if (rand <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

export function recordAnswer(progress, itemId, correct) {
  const updated = { ...progress };
  updated.itemScores = { ...updated.itemScores };
  updated.seenItems = [...updated.seenItems];
  updated.completedItems = [...updated.completedItems];

  const currentScore = updated.itemScores[itemId] ?? 0;

  if (correct) {
    updated.itemScores[itemId] = currentScore * 0.5 + 0.5;
    updated.correctCount = (updated.correctCount || 0) + 1;

    // Mark as completed if score >= 0.5 (answered correctly at least once)
    if (!updated.completedItems.includes(itemId)) {
      updated.completedItems.push(itemId);
    }

    // Introduce new items every N correct answers, or when the pool would be empty
    const pool = updated.seenItems.filter((id) => !updated.completedItems.includes(id));
    if (updated.correctCount % NEW_ITEMS_EVERY === 0 || pool.length === 0) {
      const allIds = quizItems.map((i) => i.id);
      const unseen = allIds.filter((id) => !updated.seenItems.includes(id));
      // Add up to 2 items when pool is empty to keep things flowing
      const toAdd = pool.length === 0 ? Math.min(2, unseen.length) : Math.min(1, unseen.length);
      for (let i = 0; i < toAdd; i++) {
        const idx = Math.floor(Math.random() * (unseen.length - i));
        const newItem = unseen.splice(idx, 1)[0];
        updated.seenItems.push(newItem);
        updated.itemScores[newItem] = 0.0;
      }
    }
  } else {
    updated.itemScores[itemId] = currentScore * 0.6;
  }

  return updated;
}

export function isComplete(progress) {
  const allIds = quizItems.map((i) => i.id);
  return allIds.every((id) => progress.completedItems.includes(id));
}

export function getSessionStats(progress) {
  const completed = (progress.completedItems || []).length;
  const total = quizItems.length;
  const correct = progress.correctCount || 0;
  return { completed, total, correct };
}
