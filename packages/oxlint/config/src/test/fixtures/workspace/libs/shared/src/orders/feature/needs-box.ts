import { isLongBook } from '../../books/api';

export const needsBox = (pages: number): boolean => isLongBook(pages);
