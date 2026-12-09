import { useEffect, useRef } from 'react';
import { ImagePlus, Sparkles, User, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Face } from '../core/types';
import { decideGender, adultAllowed } from '../core/faces';
import { detectMainSubject } from '../core/detect';
import { useTheme } from '../theme/ThemeProvider';
import { dur } from '../theme/motion';

export type Photo = { file: File; url: string };

export type SubjectState = {
  photos: Photo[];
  faces: Face[];
  mainIndex: number;
  override: 'auto' | 'man' | 'woman';
  adultConfirmed: boolean;
  detecting: boolean;
};

export const emptySubject: SubjectState = {
  photos: [],
  faces: [],
  mainIndex: -1,
  override: 'auto',
  adultConfirmed: false,
  detecting: false,
};

export default function ImagePanel({ value, onChange }: { value: SubjectState; onChange: (next: SubjectState) => void }) {
  const { t } = useTranslation();
  const { motion: level } = useTheme();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const latest = useRef(value);
  latest.current = value;

  useEffect(() => {
    const photos = value.photos;
    return () => {
      for (const photo of photos) URL.revokeObjectURL(photo.url);
    };
    // revoke only when the panel goes away
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addFiles = async (files: FileList | null): Promise<void> => {
    if (!files || files.length === 0) return;
    const current = latest.current;
    const room = Math.max(0, 4 - current.photos.length);
    const picked = Array.from(files)
      .slice(0, room)
      .map((file) => ({ file, url: URL.createObjectURL(file) }));
    if (picked.length === 0) return;
    const photos = [...current.photos, ...picked];
    onChange({ ...current, photos, detecting: true, faces: [], mainIndex: -1 });
    try {
      const bitmap = await createImageBitmap(photos[0].file, { imageOrientation: 'from-image' });
      const result = await detectMainSubject(bitmap);
      bitmap.close();
      onChange({ ...latest.current, faces: result.faces, mainIndex: result.mainIndex, detecting: false });
    } catch {
      onChange({ ...latest.current, faces: [], mainIndex: -1, detecting: false });
    }
  };

  const mainFace = value.mainIndex >= 0 ? value.faces[value.mainIndex] : undefined;
  const decision = decideGender(mainFace, value.override);
  const allowed = adultAllowed(mainFace, value.adultConfirmed);
  const underAge = Boolean(mainFace && mainFace.age < 18);
  const genderText = decision.sure ? `${t(decision.gender)} · ${Math.round(decision.confidence * 100)}%` : t('not_sure');

  return (
    <div>
      <div className="row-between" style={{ minHeight: 32 }}>
        <span className="label">{t('reference_image')}</span>
        <span className="hint">{t('photos_note')}</span>
      </div>

      <div className="photo-grid">
        {value.photos.map((photo, index) => (
          <div className="photo-cell" key={photo.url}>
            <img src={photo.url} alt="" />
            {index === 0 && (
              <span style={{ position: 'absolute', insetInlineStart: 6, bottom: 6, background: 'rgba(0,0,0,0.55)', borderRadius: 999, padding: '2px 8px', fontSize: 10 }}>
                {t('main_person')}
              </span>
            )}
          </div>
        ))}
        {value.photos.length < 4 && (
          <button type="button" className="photo-cell photo-add" onClick={() => inputRef.current?.click()}>
            <ImagePlus size={20} />
            {t('add_photo')}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => {
          void addFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {value.photos.length > 0 && (
        <div style={{ marginTop: 12, transition: `opacity ${level === 'off' ? 0 : dur.base}s` }}>
          {value.detecting ? (
            <div className="chip-gender shimmer" style={{ color: 'transparent', minWidth: 120 }}>
              {t('detecting')}
            </div>
          ) : (
            <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
              <span className="chip-gender">
                {decision.gender === 'woman' ? <User size={15} /> : <User size={15} />}
                {genderText}
              </span>
              {value.faces.length > 1 && (
                <span className="chip-gender">
                  <Users size={15} />
                  {t('group_photo')}
                </span>
              )}
            </div>
          )}

          {value.faces.length > 1 && (
            <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {value.faces.map((face, index) => (
                <button
                  key={index}
                  type="button"
                  className={`small-btn${index === value.mainIndex ? ' active' : ''}`}
                  onClick={() => onChange({ ...value, mainIndex: index })}
                >
                  {index + 1} · {face.gender === 'woman' ? t('woman') : t('man')} {Math.round(face.confidence * 100)}%
                </button>
              ))}
            </div>
          )}

          <div className="segmented" style={{ marginTop: 10 }}>
            {(['auto', 'man', 'woman'] as const).map((key) => (
              <button key={key} type="button" className={value.override === key ? 'active' : ''} onClick={() => onChange({ ...value, override: key })}>
                {t(key)}
              </button>
            ))}
          </div>

          <label className="row-between" style={{ minHeight: 44, gap: 10 }}>
            <span className="hint" style={{ flex: 1 }}>{t('age_confirm')}</span>
            <input
              type="checkbox"
              checked={value.adultConfirmed && !underAge}
              disabled={underAge}
              onChange={(e) => onChange({ ...value, adultConfirmed: e.target.checked })}
              style={{ width: 22, height: 22, accentColor: 'var(--primary)' }}
            />
          </label>
          {!allowed && <p className="hint">{underAge ? t('adult_locked') : t('adult_locked')}</p>}
          {value.detecting && (
            <p className="hint row" style={{ gap: 6, marginTop: 6 }}>
              <Sparkles size={13} /> {t('detecting')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
