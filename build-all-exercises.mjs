import { promises as fs } from 'fs';
import path from 'path';

const ROOT_DIR = process.cwd();
const EXERCISES_DIR = path.join(ROOT_DIR, 'exercises');
const OUTPUT_PATH = path.join(
  ROOT_DIR,
  'fitness-platform-backend',
  'src',
  'main',
  'resources',
  'static',
  'all_exercises.json'
);
const STATIC_EXERCISES_DIR = path.join(
  ROOT_DIR,
  'fitness-platform-backend',
  'src',
  'main',
  'resources',
  'static',
  'exercises'
);

async function copyDir(src, dest) {
  await fs.mkdir(dest, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      await copyDir(srcPath, destPath);
    } else {
      await fs.copyFile(srcPath, destPath);
    }
  }
}

async function main() {
  const entries = await fs.readdir(EXERCISES_DIR, { withFileTypes: true });

  const all = [];

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (!entry.name.endsWith('.json')) continue;

    const fullPath = path.join(EXERCISES_DIR, entry.name);
    const raw = await fs.readFile(fullPath, 'utf8');

    try {
      const obj = JSON.parse(raw);

      // Derive image fields from images array (most exercises have 2 images: start/end position)
      let image = null;
      let image2 = null;
      if (Array.isArray(obj.images) && obj.images.length > 0) {
        image = obj.images[0];
        if (obj.images.length > 1) {
          image2 = obj.images[1];
        }
      }

      // Combine primary + secondary muscles into one array for muscle groups
      const muscleGroups = [
        ...(Array.isArray(obj.primaryMuscles) ? obj.primaryMuscles : []),
        ...(Array.isArray(obj.secondaryMuscles) ? obj.secondaryMuscles : [])
      ];

      all.push({
        ...obj,
        image,
        image2,
        muscleGroups
      });
    } catch (e) {
      console.error(`Failed to parse ${entry.name}:`, e.message);
    }
  }

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(all, null, 2), 'utf8');

  console.log(`Wrote ${all.length} exercises to ${OUTPUT_PATH}`);

  // Copy exercise image directories to static resources
  console.log('Copying exercise images to static resources...');
  await copyDir(EXERCISES_DIR, STATIC_EXERCISES_DIR);
  console.log(`Copied exercise images to ${STATIC_EXERCISES_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


