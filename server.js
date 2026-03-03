
~ $ cat new.js
const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

// --- CONFIG ---
const TELEGRAM_TOKEN = '7790991987:AAFLUFxWQbxW-mCPl8V59Mm-TfW2pWu6gBE';
const CHANNEL_ID = '@toolhubz';
const NASA_API_KEY = 'DEMO_KEY';

const bot = new TelegramBot(TELEGRAM_TOKEN, { polling: true });

async function postApod() {
    try {
        console.log("Fetching NASA data...");
        const { data } = await axios.get(`https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}`);

        // Use raw text for a simple look
        const caption = `${data.date}\n\n${data.title}\n\n${data.explanation}`;

        if (data.media_type === 'image') {
            await bot.sendPhoto(CHANNEL_ID, data.url, { caption });
            console.log("Photo sent.");
        }
        else if (data.media_type === 'video') {
            const videoPath = path.join(__dirname, 'temp_video.mp4');
            console.log("Downloading video...");

            const res = await axios({ url: data.url, responseType: 'stream' });
            const writer = fs.createWriteStream(videoPath);
            res.data.pipe(writer);

            writer.on('finish', async () => {
                await bot.sendVideo(CHANNEL_ID, videoPath, { caption });
                fs.unlinkSync(videoPath);
                console.log("Video sent.");
            });
        }
    } catch (err) {
        console.error("Error:", err.message);
    }
}

// Run immediately for today's post
postApod();
~ $x