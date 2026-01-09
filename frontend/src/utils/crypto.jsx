
const SECRET = 5849934;

export const encryptId = (id) => btoa((id ^ SECRET).toString());
export const decryptId = (encoded) => atob(encoded) ^ SECRET;

// Secured way
// import CryptoJS from "crypto-js";
// Need install crypto-js

// const SECRET = "MY_SUPER_SECRET";

// export const encryptId = (id) => {
//   return CryptoJS.AES.encrypt(id.toString(), SECRET).toString();
// };

// export const decryptId = (encrypted) => {
//   const bytes = CryptoJS.AES.decrypt(encrypted, SECRET);
//   return bytes.toString(CryptoJS.enc.Utf8);
// };

// 2nd way
// export const encryptId = (id) => {
//   return btoa(JSON.stringify({ v: id }));
// };

// export const decryptId = (encoded) => {
//   return JSON.parse(atob(encoded)).v;
// };
