import { db } from '@/server/db';

import { createBooks } from './book';
import { createUsers } from './user';

const main = async () => {
  try {
    await createBooks();
    await createUsers();
  } catch (error) {
    console.error(error);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
};

main();
