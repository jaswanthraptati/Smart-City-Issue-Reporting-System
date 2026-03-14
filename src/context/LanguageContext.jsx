import React, { createContext, useContext, useState, useEffect } from 'react';
import en from '../locales/en.json';
import ta from '../locales/ta.json';
import te from '../locales/te.json';

const LOCALE_STORAGE_KEY = 'civic_lang';
const translations = { en, ta, te };

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
    const [lang, setLangState] = useState(() => {
        return localStorage.getItem(LOCALE_STORAGE_KEY) || 'en';
    });

    useEffect(() => {
        localStorage.setItem(LOCALE_STORAGE_KEY, lang);
    }, [lang]);

    const setLang = (newLang) => {
        if (translations[newLang]) setLangState(newLang);
    };

    const t = (namespace, key) => {
        const ns = translations[lang]?.[namespace];
        return (ns && ns[key]) || translations.en?.[namespace]?.[key] || key;
    };

    return (
        <LanguageContext.Provider value={{ lang, setLang, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const ctx = useContext(LanguageContext);
    if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
    return ctx;
}
