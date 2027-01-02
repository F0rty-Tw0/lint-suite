import { describe, expect, it } from 'vitest';

import type { FolderState } from '../common/component-folder.type.ts';
import { componentPlaceOf, folderProblemOf } from './component-place.util.ts';

const ALONE: FolderState = { isShared: false, requireFolder: false };
const SHARED: FolderState = { isShared: true, requireFolder: false };
const STRICT: FolderState = { isShared: false, requireFolder: true };

describe('FEATURE: component place', () => {
  describe('GIVEN a path below the source folder', () => {
    it.each([
      ['app/deck/ui/card.component.ts', 'ui', ['ui']],
      ['app/deck/ui/cards/card/card.component.ts', 'card', ['ui', 'cards', 'card']],
      ['app/deck/ui/card/common/card.component.ts', 'common', ['common']],
      ['lib/ui/back.component.ts', 'ui', ['ui']]
    ])('WHEN %s is read THEN its folders start at the innermost layer', (path, folder, folders) => {
      const place = componentPlaceOf(path, folder);

      expect(place).toMatchObject({ folders, isInLayer: true });
    });

    it.each([
      ['app/shell/app.component.ts', 'shell'],
      ['app.component.ts', 'src']
    ])('WHEN %s is read THEN it is in no layer and its folder is %s', (path, folder) => {
      const place = componentPlaceOf(path, folder);

      expect(place).toMatchObject({ folders: [folder], isInLayer: false });
    });

    it.each(['ui/verse-foot.component.ts', 'ui/verse-foot.page.ts', 'ui/verse-foot.ts'])(
      'WHEN %s is read THEN the name ends before the first dot',
      (path) => {
        const place = componentPlaceOf(path, 'ui');

        expect(place.name).toBe('verse-foot');
      }
    );
  });

  describe('GIVEN a component that shares its folder', () => {
    it('WHEN the file is directly in the source folder THEN its own folder lies below that', () => {
      const place = componentPlaceOf('app.component.ts', 'src');

      expect(folderProblemOf(place, SHARED)).toStrictEqual({ messageId: 'severalComponents', target: 'src/app/app.component.ts' });
    });

    it('WHEN the folder has its name THEN nothing is wrong', () => {
      const place = componentPlaceOf('ui/card/card.component.ts', 'card');

      expect(folderProblemOf(place, SHARED)).toBeNull();
    });
  });

  describe('GIVEN a component that is alone in its folder', () => {
    it('WHEN the folder has another name THEN that folder is replaced', () => {
      const place = componentPlaceOf('ui/foot/verse-foot.component.ts', 'foot');

      expect(folderProblemOf(place, ALONE)).toStrictEqual({
        messageId: 'folderName',
        target: 'ui/verse-foot/verse-foot.component.ts'
      });
    });

    it('WHEN it is directly in its layer folder THEN nothing is wrong', () => {
      const place = componentPlaceOf('feature/verse.component.ts', 'feature');

      expect(folderProblemOf(place, ALONE)).toBeNull();
    });

    it('WHEN every layer needs a folder THEN the layer folder is not enough', () => {
      const place = componentPlaceOf('feature/verse.component.ts', 'feature');

      expect(folderProblemOf(place, STRICT)).toStrictEqual({ messageId: 'folderName', target: 'feature/verse/verse.component.ts' });
    });

    it('WHEN it has the name of its layer folder THEN nothing is wrong, since a move would change nothing', () => {
      const place = componentPlaceOf('ui/ui.component.ts', 'ui');

      expect(folderProblemOf(place, STRICT)).toBeNull();
    });

    it('WHEN it is in no layer THEN nothing is wrong', () => {
      const place = componentPlaceOf('shell/app.component.ts', 'shell');

      expect(folderProblemOf(place, STRICT)).toBeNull();
    });
  });
});
