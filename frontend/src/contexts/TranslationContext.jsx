import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { getSavedLang, saveLang } from "../utils/languageHelper";

const TranslationContext = createContext();

export const TranslationProvider = ({ children }) => {
  const [translations, setTranslations] = useState({});
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState(getSavedLang() || "en");

  const API_URL = "http://localhost:8000/api/file-translations/";

  // Load translations from backend
  const fetchAllTranslations = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}${lang}/`);
      setTranslations(res.data || {});
    } catch (err) {
      console.error("Fetch translations failed", err);
    } finally {
      setLoading(false);
    }
  };

  const t = (key) => translations[key] || key;

  const editTranslation = async (key, value) => {
    const res = await axios.put(`${API_URL}${lang}/update/`, { key, value });
    setTranslations(res.data.data); // backend returns updated json
  };

  // Delete translation
  const deleteTranslation = async (key) => {
    await axios.delete(`${API_URL}${lang}/delete/${key}/`);
    const copy = { ...translations };
    delete copy[key];
    setTranslations(copy);
  };

  // Change language
  const changeLanguage = (newLang) => {
    setLang(newLang);
    saveLang(newLang);
  };

  useEffect(() => {
    fetchAllTranslations();
  }, [lang]);

  return (
    <TranslationContext.Provider
      value={{
        translations,
        loading,
        lang,
        t,
        changeLanguage,
        editTranslation,
        deleteTranslation,
      }}
    >
      {children}
    </TranslationContext.Provider>
  );
};

export const useTranslation = () => useContext(TranslationContext);
