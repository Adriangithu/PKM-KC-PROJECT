// ====== ELEMEN DOM ======
const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");

// ====== VARIABEL GLOBAL ======
let quizMode = false;
let quizAnswer = "";
let userLevel = "beginner"; // default: beginner

// ====== KNOWLEDGE BASE: GRAMMAR, VOCAB, IDIOM, DIALOG ======
const knowledgeBase = {
  grammar: {
    "present simple": {
      level: "beginner",
      explanation: "Digunakan untuk kebiasaan, fakta umum, atau rutinitas.",
      formula: "Subject + Verb (s/es untuk he/she/it)",
      examples: ["I eat breakfast every morning.", "She works at a hospital.", "Water boils at 100°C."]
    },
    "past simple": {
      level: "beginner",
      explanation: "Menunjukkan aksi yang selesai di masa lalu.",
      formula: "Subject + Verb-2 (atau did + Verb-1)",
      examples: ["I watched a movie last night.", "She visited Paris in 2020."]
    },
    "present continuous": {
      level: "beginner",
      explanation: "Aksi yang sedang berlangsung sekarang.",
      formula: "Subject + am/is/are + verb-ing",
      examples: ["I am studying English now.", "They are playing football."]
    },
    "past continuous": {
      level: "intermediate",
      explanation: "Aksi yang sedang berlangsung di masa lalu (sering dipotong aksi lain).",
      formula: "Subject + was/were + verb-ing",
      examples: ["I was cooking when you called.", "They were sleeping at 10 PM."]
    },
    "present perfect": {
      level: "intermediate",
      explanation: "Aksi yang terjadi di masa lalu tapi masih relevan sekarang.",
      formula: "Subject + have/has + past participle",
      examples: ["I have finished my homework.", "She has lived here for 5 years."]
    }
  },

  vocabulary: {
    "awesome": { level: "beginner", meaning: "Luar biasa; mengagumkan", synonyms: ["amazing", "fantastic"], example: "The concert was awesome!" },
    "exhausted": { level: "intermediate", meaning: "Sangat lelah", synonyms: ["tired", "drained"], example: "I was exhausted after the exam." },
    "brilliant": { level: "intermediate", meaning: "Cerdas atau luar biasa", synonyms: ["smart", "genius"], example: "She gave a brilliant answer." },
    "awkward": { level: "intermediate", meaning: "Canggung atau tidak nyaman", synonyms: ["uncomfortable", "embarrassing"], example: "That was an awkward silence." },
    "fluent": { level: "advanced", meaning: "Lancar berbicara bahasa", synonyms: ["smooth", "articulate"], example: "He is fluent in three languages." }
  },

  idioms: {
    "break the ice": { level: "intermediate", meaning: "Memulai percakapan agar suasana tidak canggung", example: "He told a joke to break the ice." },
    "hit the books": { level: "intermediate", meaning: "Belajar dengan serius", example: "I need to hit the books for my test." },
    "piece of cake": { level: "beginner", meaning: "Sesuatu yang sangat mudah", example: "The exam was a piece of cake!" },
    "spill the beans": { level: "advanced", meaning: "Membocorkan rahasia", example: "Don't spill the beans about the surprise party!" }
  },

  dialogues: {
    "at restaurant": {
      level: "beginner",
      conversation: [
        { speaker: "Waiter", text: "Good evening! Do you have a reservation?" },
        { speaker: "You", text: "Yes, under the name Smith." },
        { speaker: "Waiter", text: "Right this way, please." },
        { speaker: "You", text: "Could I see the menu, please?" }
      ]
    },
    "asking for help": {
      level: "beginner",
      conversation: [
        { speaker: "You", text: "Excuse me, can you help me?" },
        { speaker: "Stranger", text: "Of course! What do you need?" },
        { speaker: "You", text: "How do I get to the train station?" }
      ]
    },
    "job interview": {
      level: "advanced",
      conversation: [
        { speaker: "Interviewer", text: "Tell me about yourself." },
        { speaker: "You", text: "I'm a software engineer with 5 years of experience..." }
      ]
    }
  }
};

// ====== KAMUS DASAR (TETAP DIPERTAHANKAN) ======
const dictionary = {
  makan: "eat", minum: "drink", tidur: "sleep", belajar: "study", membaca: "read",
  menulis: "write", kucing: "cat", anjing: "dog", buku: "book", teman: "friend",
  sekolah: "school", cinta: "love", pagi: "morning", malam: "night", makanan: "food",
  berjalan: "walk", berlari: "run", nasi: "rice", suka: "like", saya: "I", kamu: "you"
};

// ====== TAMBAH PESAN KE LAYAR ======
function addMessage(sender, text, speakText = "") {
  const message = document.createElement("div");
  message.classList.add("message", sender);

  if (speakText) {
    message.innerHTML = `${text}<br>
      <button class="speak-btn" onclick="speakEnglish('${speakText.replace(/'/g, "\\'")}')">🔊 Ucapkan</button>`;
  } else {
    message.innerHTML = text;
  }

  chatBox.appendChild(message);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// ====== KIRIM PESAN USER ======
// ====== SIMPAN SEMUA PERTANYAAN USER ======
function saveUserQuestion(question) {
  if (!question.trim()) return;
  let userQuestions = JSON.parse(localStorage.getItem("userQuestions")) || [];
  userQuestions.push({
    text: question,
    timestamp: new Date().toISOString()
  });
  if (userQuestions.length > 100) {
    userQuestions = userQuestions.slice(-100);
  }
  localStorage.setItem("userQuestions", JSON.stringify(userQuestions));
}
function sendMessage() {
  const text = userInput.value.trim();
  if (text === "") return;
  addMessage("user", text);
  saveUserQuestion(text); // ← SIMPAN DI SINI
  userInput.value = "";
  setTimeout(() => processAI(text.toLowerCase()), 600);
}

userInput.addEventListener("keypress", function (e) {
  if (e.key === "Enter") {
    e.preventDefault();
    sendMessage();
  }
});

// ====== DETEKSI TOPIK CERDAS ======
function detectTopic(input) {
  const lower = input.toLowerCase();

  // Cek perintah ganti level
  if (lower.includes("level") || lower.includes("set level")) {
    if (lower.includes("pemula") || lower.includes("beginner")) return { type: "set_level", level: "beginner" };
    if (lower.includes("menengah") || lower.includes("intermediate")) return { type: "set_level", level: "intermediate" };
    if (lower.includes("lanjut") || lower.includes("advanced")) return { type: "set_level", level: "advanced" };
  }

  // Cek grammar
  for (const key in knowledgeBase.grammar) {
    if (lower.includes(key)) return { type: "grammar", key };
  }

  // Cek vocab
  for (const key in knowledgeBase.vocabulary) {
    if (lower.includes(key)) return { type: "vocabulary", key };
  }

  // Cek idiom
  for (const key in knowledgeBase.idioms) {
    if (lower.includes(key)) return { type: "idiom", key };
  }

  // Cek dialog
  if (lower.includes("percakapan") || lower.includes("dialog") || lower.includes("conversation")) {
    if (lower.includes("restoran") || lower.includes("restaurant")) return { type: "dialogue", key: "at restaurant" };
    if (lower.includes("bantuan") || lower.includes("help")) return { type: "dialogue", key: "asking for help" };
    if (lower.includes("wawancara") || lower.includes("interview")) return { type: "dialogue", key: "job interview" };
  }

  // Cek frasa umum
  if (lower.includes("apa itu") || lower.includes("what is") || lower.includes("jelaskan")) {
    const match = lower.match(/(?:apa itu|what is|jelaskan)\s+(.+)/);
    if (match) {
      const term = match[1].trim();
      // Cari di semua kategori
      for (const cat in knowledgeBase) {
        if (knowledgeBase[cat][term]) return { type: cat, key: term };
      }
    }
  }

  return null;
}

// ====== GENERATE RESPON BERDASARKAN TOPIK ======
function generateResponse(topic) {
  const { type, key, level } = topic;

  if (type === "set_level") {
    userLevel = level;
    return `✅ Level pembelajaran diatur ke: <strong>${level === "beginner" ? "Pemula" : level === "intermediate" ? "Menengah" : "Lanjut"}</strong>`;
  }

  const data = knowledgeBase[type][key];
  if (!data) return "Maaf, aku belum tahu tentang itu.";

  // Filter berdasarkan level (opsional: tampilkan juga jika level lebih rendah)
  const allowedLevels = userLevel === "beginner" ? ["beginner"] :
                       userLevel === "intermediate" ? ["beginner", "intermediate"] : 
                       ["beginner", "intermediate", "advanced"];
  
  if (!allowedLevels.includes(data.level)) {
    return `💡 Topik ini untuk level <strong>${data.level}</strong>. Saat ini kamu di level <strong>${userLevel}</strong>.<br>
            Ketik: <em>"set level intermediate"</em> untuk naik level.`;
  }

  let response = "";
  if (type === "grammar") {
    response = `
      <strong> ${key.toUpperCase()}</strong><br>
      <em>${data.explanation}</em><br><br>
      <strong>Rumus:</strong> ${data.formula}<br><br>
      <strong>Contoh:</strong><br>
      • ${data.examples.join("<br>• ")}
    `;
  } else if (type === "vocabulary") {
    response = `
      <strong>🔤 "${key}"</strong><br>
      Arti: ${data.meaning}<br>
      Sinonim: ${data.synonyms.join(", ")}<br><br>
      <em>Contoh: "${data.example}"</em>
    `;
  } else if (type === "idiom") {
    response = `
      <strong>💬 "${key}"</strong><br>
      Makna: ${data.meaning}<br><br>
      <em>Contoh: "${data.example}"</em>
    `;
  } else if (type === "dialogue") {
    response = `<strong>🗣️ Percakapan: ${key}</strong><br><br>`;
    data.conversation.forEach(line => {
      response += `<strong>${line.speaker}:</strong> ${line.text}<br>`;
    });
  }

  // Tambahkan kuis acak (30% chance)
  if (Math.random() > 0.7 && type !== "dialogue") {
    response += `<br><br>📝 <strong>Latihan!</strong> Coba terjemahkan: "${key}" → ?<br>
      <input type="text" id="quick-quiz" placeholder="Jawaban...">
      <button onclick="checkQuickQuiz('${type === 'vocabulary' ? data.example.split(' ')[0].replace(/[.,!]/g,'') : key}')">Cek</button>`;
  }

  return response;
}

// ====== CEK KUIS CEPAT ======
function checkQuickQuiz(correct) {
  const input = document.getElementById("quick-quiz");
  if (!input) return;
  const userAns = input.value.trim().toLowerCase();
  const correctLower = correct.toLowerCase();

  if (userAns === correctLower || 
      (dictionary[userAns] && dictionary[userAns].toLowerCase() === correctLower) ||
      Object.keys(dictionary).some(id => dictionary[id].toLowerCase() === userAns && id === correctLower)) {
    alert("✅ Benar! Hebat!");
  } else {
    alert(`❌ Jawaban benar: "${correct}"`);
  }
}

// ====== PROSES UTAMA AI ======
function processAI(input) {
  if (quizMode) {
    checkQuizAnswer(input);
    return;
  }

  const normalizedInput = input.replace(/[^\w\s]/gi, '').toLowerCase().trim();
  if (normalizedInput === "") {
    addMessage("bot", "Hmm... aku tidak mendengar apa-apa. Coba ketik sesuatu 😊");
    return;
  }

  // Coba deteksi topik baru dulu
  const topic = detectTopic(normalizedInput);
  if (topic) {
    const reply = generateResponse(topic);
    addMessage("bot", reply);
    return;
  }

  // Jika tidak, gunakan sistem lama (kamus, intent, dll)
  const intent = detectIntent(normalizedInput);
  let response = "";
  let speakText = "";
  let learnedWord = "";

  switch (intent.type) {
    case 'greeting':
      response = "Hello 👋 Nice to meet you! Let's learn English together!<br>Ketik: <em>'Apa itu present simple?'</em> atau <em>'Arti kata awesome?'</em>";
      speakText = "Hello! Nice to meet you!";
      break;
    case 'thanks':
      response = "You're welcome! 😊 Keep learning and have fun!";
      speakText = "You're welcome!";
      break;
    case 'farewell':
      response = "Goodbye! See you again soon 👋";
      speakText = "Goodbye!";
      break;
    case 'feeling':
      response = "I'm doing great, thank you! How are you feeling today?";
      speakText = "I'm doing great, thank you!";
      break;
    case 'grammar':
      response = "🧠 Grammar tips: Gunakan pola dasar 'Subject + Verb + Object'. Contoh: 'I read a book' → 'Saya membaca buku'.<br>Coba tanya: <em>'Apa itu past continuous?'</em>";
      speakText = "I read a book";
      break;
    case 'quiz':
      startQuiz();
      return;
    case 'history':
      response = showLearningHistory();
      break;
    case 'translation':
      const result = handleTranslation(intent.word);
      response = result.text;
      speakText = result.english;
      learnedWord = result.word;
      break;
    case 'free_text':
      response = handleFreeText(normalizedInput);
      break;
    default:
      response = "Hmm... aku belum mengerti 😅. Coba:<br>• 'Apa itu present simple?'<br>• 'Arti kata awesome?'<br>• 'Set level intermediate'";
      break;
  }

  if (learnedWord) saveLearnedWord(learnedWord);
  addMessage("bot", response, speakText);
}

// ====== DETEKSI INTENT (DARI KODE LAMA — TETAP DIGUNAKAN) ======
function detectIntent(input) {
  const greetings = ['halo', 'hai', 'hello', 'hi'];
  const thanks = ['terima kasih', 'makasih', 'thanks'];
  const farewells = ['selamat tinggal', 'dadah', 'bye'];
  const feelings = ['apa kabar', 'how are you', 'kabar'];
  const grammar = ['grammar', 'tata bahasa'];
  const quiz = ['kuis', 'quiz', 'latihan'];
  const history = ['riwayat', 'kata yang saya pelajari'];

  for (let g of greetings) if (input.includes(g)) return { type: 'greeting' };
  for (let t of thanks) if (input.includes(t)) return { type: 'thanks' };
  for (let f of farewells) if (input.includes(f)) return { type: 'farewell' };
  for (let f of feelings) if (input.includes(f)) return { type: 'feeling' };
  for (let g of grammar) if (input.includes(g)) return { type: 'grammar' };
  for (let q of quiz) if (input.includes(q)) return { type: 'quiz' };
  for (let h of history) if (input.includes(h)) return { type: 'history' };

  const wordsInInput = input.split(' ');
  for (let word of wordsInInput) {
    if (dictionary[word]) return { type: 'translation', word };
  }

  return { type: 'free_text' };
}

// ====== FUNGSI LAMA (TETAP DIPERTAHANKAN) ======
function handleTranslation(input) {
  const kataDicari = input.split(" ").find((word) => dictionary[word]);
  if (kataDicari) {
    const eng = dictionary[kataDicari];
    const kalimat = `I ${eng} every day.`;
    return {
      text: `Kata "<b>${kataDicari}</b>" dalam bahasa Inggris adalah "<b>${eng}</b>".<br>Contoh kalimat: "${kalimat}" → 'Saya ${kataDicari} setiap hari.'`,
      english: kalimat,
      word: kataDicari,
    };
  } else {
    return {
      text: "❌ Maaf, saya belum tahu kata itu. Coba kata lain seperti 'makan', 'minum', atau 'belajar'.",
      english: "",
      word: "",
    };
  }
}

function startQuiz() {
  const words = Object.keys(dictionary);
  const randomWord = words[Math.floor(Math.random() * words.length)];
  quizAnswer = dictionary[randomWord];
  quizMode = true;
  addMessage("bot", `🎯 Apa bahasa Inggris dari "<b>${randomWord}</b>"?`);
}

function checkQuizAnswer(answer) {
  if (answer === quizAnswer) {
    addMessage("bot", "✅ Benar sekali! Hebat kamu 🎉");
  } else {
    addMessage("bot", `❌ Belum tepat. Jawaban yang benar adalah "<b>${quizAnswer}</b>".`);
  }
  quizMode = false;
}

function handleFreeText(input) {
  const wordsInInput = input.split(' ');
  let matchedWords = wordsInInput.filter(word => dictionary[word]);
  if (matchedWords.length > 0) {
    let responses = matchedWords.map(word => {
      saveLearnedWord(word);
      return `Kata "<b>${word}</b>" = "<b>${dictionary[word]}</b>"`;
    });
    return responses.join("<br>");
  }
  return "Hmm... coba tanya: <em>'Apa itu present simple?'</em> atau <em>'Arti kata awesome?'</em>";
}

function saveLearnedWord(word) {
  let history = JSON.parse(localStorage.getItem("learningHistory")) || [];
  if (!history.includes(word)) {
    history.push(word);
    localStorage.setItem("learningHistory", JSON.stringify(history));
  }
}

function showLearningHistory() {
  const history = JSON.parse(localStorage.getItem("learningHistory")) || [];
  if (history.length === 0) return "📭 Kamu belum belajar kata apa pun.";
  const list = history.map((word, i) => `${i + 1}. ${word} → ${dictionary[word]}`).join("<br>");
  return `📚 Kata yang sudah kamu pelajari:<br>${list}`;
}

function speakEnglish(text) {
  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "en-US";
  speech.rate = 0.95;
  speechSynthesis.speak(speech);
}
// ====================== FITUR: AUTO BUAT MATERI & LATIHAN ======================

// Simpan materi otomatis dari input pengguna
async function generateAndSaveMaterial(topicName, aiResponse) {
  const learnedTopics = JSON.parse(localStorage.getItem("learnedTopics")) || [];
  
  // Deteksi tipe materi dari kata kunci
  let type = "grammar";
  if (topicName.toLowerCase().includes("idiom")) type = "idiom";
  else if (topicName.toLowerCase().includes("vocab") || topicName.toLowerCase().includes("kosakata")) type = "vocabulary";

  // Buat struktur materi baru
  const newMaterial = {
    id: `${type}::${topicName}`,
    type,
    key: topicName,
    content: aiResponse,
    status: "not_started",
    lastQuizScore: null
  };

  // Cegah duplikat
  const exists = learnedTopics.find(m => m.id === newMaterial.id);
  if (!exists) {
    learnedTopics.push(newMaterial);
    localStorage.setItem("learnedTopics", JSON.stringify(learnedTopics));

    // Simpan juga ke riwayat belajar
    const history = JSON.parse(localStorage.getItem("learningHistory")) || [];
    history.push(topicName);
    localStorage.setItem("learningHistory", JSON.stringify(history));

    addMessage("bot", ` Materi <strong>${topicName}</strong> berhasil dibuat dan disimpan! 
    Kamu bisa membukanya di menu <a href="materi.html">Materi</a>.`);
  } else {
    addMessage("bot", ` Materi <strong>${topicName}</strong> sudah ada. Kamu bisa membukanya di menu Materi.`);
  }
}

// Analisis perintah pengguna
async function handleMaterialCommand(input) {
  const pattern = /(materi|pelajaran|bahas)\s+tentang\s+(.+)/i;
  const match = input.match(pattern);
  if (!match) return false;

  const topicName = match[2].trim();
  addMessage("bot", `✏️ Sedang membuat materi "${topicName}"...`);

  // Panggil AI (bisa Hugging Face / OpenAI sesuai yang kamu pakai)
  const aiResponse = await askHuggingFace(`Buatkan materi belajar Bahasa Inggris tentang ${topicName}. 
  Jelaskan dalam bahasa Indonesia dengan contoh kalimat berbahasa Inggris. 
  Buat juga 1 latihan singkat dengan kunci jawabannya.`);

  await generateAndSaveMaterial(topicName, aiResponse);
  return true;
}
// ====================== FITUR: GENERATOR LATIHAN OTOMATIS ======================

// Buat soal otomatis dari isi materi AI
function generateAIQuiz(topicName, aiText) {
  const sentences = aiText.split(/[.!?]/).map(s => s.trim()).filter(s => s.length > 10);
  const randomSentence = sentences[Math.floor(Math.random() * sentences.length)];
  const words = randomSentence.split(" ");
  const targetWord = words[Math.floor(Math.random() * words.length)];
  
  return {
    question: `Apa arti kata "<b>${targetWord}</b>" dalam kalimat: "${randomSentence}"?`,
    answer: targetWord,
    sentence: randomSentence,
    topic: topicName
  };
}

// Simpan hasil kuis dan tampilkan nilai
function saveQuizResult(topicName, isCorrect) {
  const learnedTopics = JSON.parse(localStorage.getItem("learnedTopics")) || [];
  const topic = learnedTopics.find(t => t.key === topicName);
  if (!topic) return;

  if (!topic.quizAttempts) topic.quizAttempts = [];
  topic.quizAttempts.push(isCorrect);
  const correctCount = topic.quizAttempts.filter(x => x).length;
  const score = Math.round((correctCount / topic.quizAttempts.length) * 100);
  topic.lastQuizScore = score;

  localStorage.setItem("learnedTopics", JSON.stringify(learnedTopics));
}

// ====== TAMPILKAN KUIS DARI MATERI BARU ======
function showGeneratedQuiz(topicName, quizObj) {
  const quizHTML = `
    <div class="quiz-block">
      <strong>🧩 Latihan Otomatis:</strong><br><br>
      ${quizObj.question}<br><br>
      <input type="text" id="quiz-answer" placeholder="Jawabanmu...">
      <button onclick="checkGeneratedQuiz('${topicName}', '${quizObj.answer.replace(/'/g, "\\'")}')">Cek Jawaban</button>
    </div>
  `;
  addMessage("bot", quizHTML);
}

// ====== CEK JAWABAN LATIHAN OTOMATIS ======
function checkGeneratedQuiz(topicName, correctAnswer) {
  const ansInput = document.getElementById("quiz-answer");
  if (!ansInput) return;

  const userAns = ansInput.value.trim().toLowerCase();
  const isCorrect = userAns === correctAnswer.toLowerCase();

  if (isCorrect) {
    addMessage("bot", `✅ Benar! Hebat kamu 🎉`);
  } else {
    addMessage("bot", `❌ Kurang tepat. Jawaban yang benar: "<b>${correctAnswer}</b>"`);
  }

  saveQuizResult(topicName, isCorrect);
}
// ====== AUTO-SAVE & AUTO-LOAD INPUT TEXT ======
const USER_INPUT_KEY = "chatbot_user_input";

// Simpan input setiap kali user mengetik (debounce 500ms)
let inputSaveTimer;
userInput.addEventListener("input", () => {
  clearTimeout(inputSaveTimer);
  inputSaveTimer = setTimeout(() => {
    localStorage.setItem(USER_INPUT_KEY, userInput.value);
  }, 500);
});

// Muat input yang disimpan saat halaman dimuat
window.addEventListener("DOMContentLoaded", () => {
  const savedInput = localStorage.getItem(USER_INPUT_KEY);
  if (savedInput) {
    userInput.value = savedInput;
  }
});

// Hapus input tersimpan saat pesan berhasil dikirim
function clearSavedInput() {
  localStorage.removeItem(USER_INPUT_KEY);
  userInput.value = "";
}

// Modifikasi fungsi sendMessage untuk hapus input tersimpan
const originalSendMessage = sendMessage;
sendMessage = function() {
  const text = userInput.value.trim();
  if (text === "") return;
  originalSendMessage();
  clearSavedInput(); // Hapus dari localStorage setelah kirim
};
// ====== SIMPAN SEMUA PERTANYAAN USER KE RIWAYAT ======
function saveUserQuestion(question) {
  if (!question.trim()) return;

  let userQuestions = JSON.parse(localStorage.getItem("userQuestions")) || [];
  userQuestions.push({
    text: question,
    timestamp: new Date().toISOString()
  });
  // Batasi riwayat maksimal 100 pertanyaan agar tidak terlalu besar
  if (userQuestions.length > 100) {
    userQuestions = userQuestions.slice(-100);
  }
  localStorage.setItem("userQuestions", JSON.stringify(userQuestions));
}