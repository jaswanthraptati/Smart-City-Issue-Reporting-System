import React, { useState, useRef, useEffect } from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const LANG_OPTIONS = [
    { code: 'en', labelKey: 'english' },
    { code: 'ta', labelKey: 'tamil' },
    { code: 'te', labelKey: 'telugu' },
];

export default function LanguageSwitcher() {
    const { lang, setLang, t } = useLanguage();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const currentLabel = LANG_OPTIONS.find(o => o.code === lang)?.labelKey
        ? t('common', LANG_OPTIONS.find(o => o.code === lang).labelKey)
        : 'English';

    return (
        <div ref={dropdownRef} style={{ position: 'relative' }}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="btn btn-outline"
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.4rem 0.75rem',
                    fontSize: '0.8rem',
                    minWidth: '100px',
                }}
            >
                <Globe size={16} color="var(--text-muted)" />
                <span style={{ color: 'var(--text-main)', flex: 1, textAlign: 'left' }}>{currentLabel}</span>
                <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>▼</span>
            </button>

            {isOpen && (
                <div
                    style={{
                        position: 'absolute',
                        top: '100%',
                        right: 0,
                        marginTop: '0.25rem',
                        background: 'white',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--border-radius-sm)',
                        boxShadow: 'var(--shadow-md)',
                        minWidth: '140px',
                        zIndex: 100,
                        overflow: 'hidden',
                    }}
                >
                    {LANG_OPTIONS.map((opt) => (
                        <button
                            key={opt.code}
                            type="button"
                            onClick={() => {
                                setLang(opt.code);
                                setIsOpen(false);
                            }}
                            style={{
                                display: 'block',
                                width: '100%',
                                padding: '0.6rem 1rem',
                                border: 'none',
                                background: lang === opt.code ? 'var(--primary-light)' : 'transparent',
                                color: lang === opt.code ? 'var(--primary-dark)' : 'var(--text-main)',
                                fontSize: '0.875rem',
                                textAlign: 'left',
                                cursor: 'pointer',
                            }}
                        >
                            {t('common', opt.labelKey)}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
