document.getElementById('start-button').addEventListener('click', async () => {
    const convertText = document.getElementById('convert_text');
    const language = document.getElementById('language-selector').value;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Speech Recognition not supported. Use Chrome.");

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.interimResults = false;
    recognition.continuous = false;

    convertText.textContent = "Listening...";

    recognition.onresult = async (e) => {
        const transcript = Array.from(e.results).map(r => r[0].transcript).join('');
        convertText.textContent = `${transcript} (Translating...)`;

        try {
            const translated = await translateText(transcript, language.split('-')[0], 'en');
            convertText.textContent = `${transcript} (${translated})`;
        } catch (err) {
            console.error("Translation error:", err);
            convertText.textContent = `${transcript} (Translation failed)`;
        }
    };

    recognition.onend = () => console.log("Speech recognition ended.");
    recognition.start();
});

async function translateText(text, source, target) {
    const res = await fetch(`https://translation.googleapis.com/language/translate/v2?key=AIzaSyCP8tywLidqLLngD9JlEUSgKor8qc1Yjdc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: text, source, target, format: 'text' })
    });

    if (!res.ok) throw new Error("API Error");
    const data = await res.json();
    return data.data.translations[0].translatedText;
}
