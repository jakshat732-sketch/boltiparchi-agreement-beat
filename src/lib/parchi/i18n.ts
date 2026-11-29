import type { Lang } from "./types";
import { useParchi } from "./store";
import { rupees } from "./parse";

const en = {
  tagline: "Speak. Agree. Record.", worker: "Worker", customer: "Customer",
  workerMode: "Worker mode", customerMode: "Customer mode",
  workerIntro: "Create a job and speak the work and price.", customerIntro: "Open a job code, listen, and approve.",
  newJob: "New job", myJobs: "My jobs", tapToSpeak: "Tap to speak", listening: "Listening…", processing: "Understanding…",
  tapToStop: "Tap to stop", transcript: "What you said (edit if needed)", work: "Work", price: "Price (₹)",
  readBack: "Read back", confirmSend: "Confirm & send to customer", tryAgain: "Speak again",
  waitingCustomer: "Waiting for customer approval", approved: "Approved", rejected: "Rejected", pending: "Pending",
  original: "Original work", extra: "Additional work", proposeExtra: "Propose additional work",
  receipt: "Final receipt", total: "Total", shareCode: "Job code for customer", openCustomer: "Open customer screen",
  enterCode: "Enter 6-digit job code", open: "Open", approve: "Approve", reject: "Reject",
  listen: "Listen", sayHaan: "Or say “Haan” / “Nahi”", noPending: "Nothing waiting for your approval.",
  history: "Agreement history", byVoice: "by voice", byButton: "by button", withdraw: "Withdraw",
  create: "Create job", trade: "Trade", workerName: "Your name", customerName: "Customer name", phone: "Customer phone",
  address: "Address", back: "Back", notFound: "No job found for this code.", resetDemo: "Reset demo data",
  examples: "Try saying", amountMissing: "Price not found — please type it.", demoJobs: "Demo job codes",
  demoBanner: "Demo Mode: jobs are saved in this browser only. No account or API key needed.", voiceFallback: "Live voice is not available in this browser, so the mic fills in a sample phrase.",
  readOriginal: (d: string, a: number) => `Work: ${d}. Price: ${a} rupees. Do you agree?`,
  readChange: (d: string, a: number) => `Additional work: ${d}. Extra price: ${a} rupees. Do you approve?`,
  workerRead: (d: string, a: number) => `Do you want to confirm a labour charge of ₹${a} for ${d}?`,
  material: "Material (₹)", typeInstead: "Type instead", edit: "Edit", heardBySarvam: "Recognised by Sarvam AI", heardByBrowser: "Recognised by browser voice",
  sampleUsed: "Sample phrase filled in — this was not your real voice.",
  voiceErr: { micDenied: "Microphone permission was denied. Allow the mic in your browser, or type instead.", unclear: "Couldn't hear that clearly. Please speak again or type.", tooLong: "Recording was too long. Keep it under 30 seconds.", unsupported: "This audio format couldn't be read. Please try again or type.", service: "Voice service isn't working right now. Please type instead.", network: "No connection to the voice service. Please type instead." } as Record<string, string>,
  rejectedOriginal: "Customer rejected the original agreement. Speak a revised offer.",
  grandTotal: (n: number) => `Approved total ${rupees(n)}`, customerWaiting: "Waiting for worker to send details",
};
type Dict = typeof en;

const hi: Dict = {
  ...en, tagline: "बोलो। मानो। लिखो।", worker: "कारीगर", customer: "ग्राहक", workerMode: "कारीगर मोड", customerMode: "ग्राहक मोड",
  workerIntro: "काम बनाइए और काम व दाम बोलिए।", customerIntro: "जॉब कोड खोलिए, सुनिए और मंज़ूरी दीजिए।",
  newJob: "नया काम", myJobs: "मेरे काम", tapToSpeak: "बोलने के लिए दबाएँ", listening: "सुन रहे हैं…", processing: "समझ रहे हैं…",
  tapToStop: "रोकने के लिए दबाएँ", transcript: "आपने क्या कहा (बदल सकते हैं)", work: "काम", price: "दाम (₹)",
  readBack: "सुनाएँ", confirmSend: "पक्का करें और ग्राहक को भेजें", tryAgain: "फिर से बोलें",
  waitingCustomer: "ग्राहक की मंज़ूरी का इंतज़ार", approved: "मंज़ूर", rejected: "नामंज़ूर", pending: "बाकी",
  original: "मूल काम", extra: "अतिरिक्त काम", proposeExtra: "अतिरिक्त काम जोड़ें", receipt: "अंतिम रसीद", total: "कुल",
  shareCode: "ग्राहक के लिए जॉब कोड", openCustomer: "ग्राहक स्क्रीन खोलें", enterCode: "6 अंकों का जॉब कोड डालें", open: "खोलें",
  approve: "मंज़ूर", reject: "नामंज़ूर", listen: "सुनें", sayHaan: "या बोलें “हाँ” / “नहीं”", noPending: "अभी कुछ मंज़ूरी के लिए नहीं है।",
  history: "समझौते का रिकॉर्ड", byVoice: "आवाज़ से", byButton: "बटन से", withdraw: "वापस लें", create: "काम बनाएँ",
  trade: "काम का प्रकार", workerName: "आपका नाम", customerName: "ग्राहक का नाम", phone: "ग्राहक का फ़ोन", address: "पता",
  back: "वापस", notFound: "इस कोड का कोई काम नहीं मिला।", resetDemo: "डेमो डेटा रीसेट", examples: "ऐसे बोलें",
  amountMissing: "दाम नहीं मिला — कृपया लिखें।", demoJobs: "डेमो जॉब कोड",
  demoBanner: "डेमो मोड: काम सिर्फ़ इसी ब्राउज़र में सेव होते हैं, कोई अकाउंट या API key ज़रूरी नहीं।", voiceFallback: "इस ब्राउज़र में लाइव आवाज़ उपलब्ध नहीं है, इसलिए माइक एक नमूना वाक्य भरता है।",
  readOriginal: (d, a) => `काम: ${d}। दाम: ${a} रुपये। क्या आप सहमत हैं?`,
  readChange: (d, a) => `अतिरिक्त काम: ${d}। अतिरिक्त दाम: ${a} रुपये। क्या आप मंज़ूर करते हैं?`,
  workerRead: (d, a) => `क्या आप ${d} के लिए ₹${a} लेबर चार्ज कन्फ़र्म करना चाहते हैं?`,
  material: "सामान (₹)", typeInstead: "लिखकर डालें", edit: "बदलें", heardBySarvam: "Sarvam AI ने पहचाना", heardByBrowser: "ब्राउज़र ने पहचाना",
  sampleUsed: "नमूना वाक्य भरा गया — यह आपकी असली आवाज़ नहीं थी।",
  voiceErr: { micDenied: "माइक की अनुमति नहीं मिली। ब्राउज़र में माइक चालू करें या लिखकर डालें।", unclear: "साफ़ सुनाई नहीं दिया। फिर से बोलें या लिखें।", tooLong: "रिकॉर्डिंग बहुत लंबी है। 30 सेकंड से कम रखें।", unsupported: "यह ऑडियो पढ़ा नहीं जा सका। फिर कोशिश करें या लिखें।", service: "आवाज़ सेवा अभी काम नहीं कर रही। कृपया लिखकर डालें।", network: "आवाज़ सेवा से कनेक्शन नहीं है। कृपया लिखकर डालें।" },
  rejectedOriginal: "ग्राहक ने मूल समझौता मना किया। नया दाम बोलें।",
  grandTotal: (n) => `मंज़ूर कुल ${rupees(n)}`, customerWaiting: "कारीगर के विवरण भेजने का इंतज़ार",
};

const hinglish: Dict = {
  ...en, tagline: "Bolo. Maano. Likho.", worker: "Karigar", customer: "Customer", workerMode: "Karigar mode", customerMode: "Customer mode",
  workerIntro: "Job banao, kaam aur daam bolo.", customerIntro: "Job code kholo, suno aur approve karo.",
  newJob: "Naya job", myJobs: "Mere jobs", tapToSpeak: "Bolne ke liye dabaiye", listening: "Sun rahe hain…", processing: "Samajh rahe hain…",
  tapToStop: "Rokne ke liye dabaiye", transcript: "Aapne kya bola (edit kar sakte hain)", work: "Kaam", price: "Daam (₹)",
  readBack: "Sunao", confirmSend: "Confirm karke customer ko bhejo", tryAgain: "Phir se bolo",
  waitingCustomer: "Customer approval ka intezaar", approved: "Approved", rejected: "Rejected", pending: "Pending",
  original: "Original kaam", extra: "Extra kaam", proposeExtra: "Extra kaam propose karo", receipt: "Final receipt", total: "Total",
  shareCode: "Customer ke liye job code", openCustomer: "Customer screen kholo", enterCode: "6-digit job code daaliye", open: "Kholo",
  approve: "Haan, approve", reject: "Nahi, reject", listen: "Suniye", sayHaan: "Ya boliye “Haan” / “Nahi”", noPending: "Abhi kuch approve karna baaki nahi.",
  history: "Agreement history", byVoice: "voice se", byButton: "button se", withdraw: "Wapas lo", create: "Job banao",
  trade: "Trade", workerName: "Aapka naam", customerName: "Customer ka naam", phone: "Customer phone", address: "Address",
  back: "Wapas", notFound: "Is code ka koi job nahi mila.", resetDemo: "Demo data reset", examples: "Aise boliye",
  amountMissing: "Daam nahi mila — type kar dijiye.", demoJobs: "Demo job codes",
  demoBanner: "Demo Mode: jobs are saved in this browser only, no account or API key needed.", voiceFallback: "Live voice isn't available in this browser, so the mic fills in a sample phrase.",
  readOriginal: (d, a) => `Kaam: ${d}. Daam: ${a} rupaye. Kya aap sehmat hain?`,
  readChange: (d, a) => `Extra kaam: ${d}. Extra daam: ${a} rupaye. Kya aap approve karte hain?`,
  workerRead: (d, a) => `Aap ${d} ke liye ₹${a} labour charge confirm karna chahte hain?`,
  material: "Saamaan (₹)", typeInstead: "Likh kar daalo", edit: "Edit", heardBySarvam: "Sarvam AI ne pehchana", heardByBrowser: "Browser ne pehchana",
  sampleUsed: "Sample phrase bhara gaya — ye aapki asli awaaz nahi thi.",
  voiceErr: { micDenied: "Mic ki permission nahi mili. Browser mein mic allow karo ya likh kar daalo.", unclear: "Saaf sunai nahi diya. Phir se bolo ya likho.", tooLong: "Recording bahut lambi hai. 30 second se kam rakho.", unsupported: "Ye audio padha nahi gaya. Phir try karo ya likho.", service: "Voice service abhi kaam nahi kar rahi. Likh kar daalo.", network: "Voice service se connection nahi hai. Likh kar daalo." },
  rejectedOriginal: "Customer ne original agreement reject kiya. Naya offer boliye.",
  grandTotal: (n) => `Approved total ${rupees(n)}`, customerWaiting: "Karigar ke details bhejne ka intezaar",
};

const dicts: Record<Lang, Dict> = { en, hi, hinglish };
export function useT() {
  const { lang } = useParchi();
  return { t: dicts[lang], lang };
}
