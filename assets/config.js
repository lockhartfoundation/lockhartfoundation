/* Paste your Google Apps Script web app URL between the quotes to switch on
   grant applications and newsletter sign-ups. Leave blank to keep them off. */
window.LF_CONFIG = {
  formEndpoint: 'https://script.google.com/macros/s/AKfycbygCvzlwemvxcy0huENUK2NtFrBs9uyMmQRIFyFurDPhmHyqBLGsYIrvcbwLkkxeRmxHQ/exec',
  newsletterEndpoint: 'https://script.google.com/macros/s/AKfycbygCvzlwemvxcy0huENUK2NtFrBs9uyMmQRIFyFurDPhmHyqBLGsYIrvcbwLkkxeRmxHQ/exec',
  // Newsletter sign-ups go to Firebase (Firestore, "subscribers" collection) once these are filled in.
  firebase: {
    apiKey: 'AIzaSyDxz7jHC0VYKEofbzPA-BBokBFX5K1fn0U',
    projectId: 'lockhartfoundation'
  }
};
