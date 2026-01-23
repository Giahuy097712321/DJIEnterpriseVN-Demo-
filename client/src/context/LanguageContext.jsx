import { createContext, useContext, useState } from "react";

// 1. Tạo Context
const LanguageContext = createContext();

// 2. Provider bọc toàn app
export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState("en"); // mặc định English

  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      {children}
    </LanguageContext.Provider>
  );
};

// 3. Custom hook cho gọn
export const useLanguage = () => useContext(LanguageContext);
