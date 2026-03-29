import fs from 'fs/promises';
import path from 'path';

const dataFile = path.resolve(process.cwd(), 'backend/data/chapters.json');

export async function readStructure() {
  const raw = await fs.readFile(dataFile, 'utf-8');
  return JSON.parse(raw);
}

export async function writeStructure(structure) {
  await fs.writeFile(dataFile, JSON.stringify(structure, null, 2));
}

export function getChapterRef(structure, classId, subject, chapterId) {
  if (!structure[classId]) throw new Error(`Class not found: ${classId}`);
  if (!structure[classId][subject]) throw new Error(`Subject not found: ${subject}`);
  if (!structure[classId][subject][chapterId]) throw new Error(`Chapter not found: ${chapterId}`);

  return structure[classId][subject][chapterId];
}
