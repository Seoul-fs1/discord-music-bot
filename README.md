# Discord Music Bot

A feature-rich Discord music bot built with Node.js, discord.js, and @discordjs/voice. This bot provides comprehensive music playback features along with voice channel management capabilities.

## Features

### 🎵 Music Playback
- Play songs from YouTube (URL or search query)
- Pause, resume, skip, and stop playback
- Queue management with shuffle and loop modes
- Volume control
- Forward/backward seeking
- Now playing display with progress bar
- Button controls for quick actions

### 🎤 Voice Channel Controls
- Server mute/unmute users
- Server deafen/undeafen users
- Disconnect users from voice channels
- Move users between voice channels

### ⚙️ Voice Channel Management
- Create and delete voice channels
- Lock/unlock voice channels
- Set user limits
- Rename channels
- Invite specific users to locked channels

### 🔧 Utilities
- Auto-join voice channels
- Lyrics fetching
- Comprehensive help command
- Auto-disconnect after inactivity

## Prerequisites

- Node.js 18.0.0 or higher
- FFmpeg installed on your system (or use ffmpeg-static package)
- A Discord bot application token
- Discord server with appropriate permissions

## Installation

1. **Clone or download this repository**
   ```bash
   cd discord-music-bot
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `.env.example` to `.env`
   - Fill in your Discord bot token:
     ```
     DISCORD_TOKEN=your_bot_token_here
     ```
   - Optionally add YouTube API key and Genius API key for enhanced features

4. **Configure the bot** (optional)
   - Edit `config.json` to customize default settings:
     - `defaultVolume`: Default playback volume (0-100)
     - `autoLeave`: Enable/disable auto-leave on inactivity
     - `autoLeaveCooldown`: Time in milliseconds before auto-leave (default: 5 minutes)
     - `maxQueueSize`: Maximum songs in queue
     - `embedColor`: Color for embed messages

## Setting Up Your Discord Bot

### Step 1: Create a Discord Application

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application"
3. Give it a name and click "Create"
4. Go to the "Bot" section in the left sidebar
5. Click "Add Bot" and confirm
6. Under "Privileged Gateway Intents", enable:
   - ✅ Server Members Intent
   - ✅ Message Content Intent
7. Copy the bot token (you'll need this for your `.env` file)

### Step 2: Invite Bot to Your Server

1. Go to the "OAuth2" → "URL Generator" section
2. Select scopes:
   - ✅ `bot`
   - ✅ `applications.commands`
3. Select bot permissions:
   - ✅ Connect
   - ✅ Speak
   - ✅ Use Voice Activity
   - ✅ Manage Channels
   - ✅ Moderate Members
   - ✅ Move Members
   - ✅ Send Messages
   - ✅ Embed Links
   - ✅ Read Message History
4. Copy the generated URL and open it in your browser
5. Select your server and authorize

### Step 3: Deploy Commands

Before running the bot, you need to register slash commands:

1. Get your Application (Client) ID from the "General Information" page
2. Add it to your `.env` file:
   ```
   CLIENT_ID=your_client_id_here
   ```
3. Run the deploy script:
   ```bash
   node deploy-commands.js
   ```

## Running the Bot

Start the bot with:
```bash
npm start
```

Or:
```bash
node index.js
```

You should see:
```
✅ Bot is ready! Logged in as YourBot#1234
📊 Serving 1 guild(s)
```

## Commands

### Music Playback Commands

| Command | Description | Usage |
|---------|-------------|-------|
| `/play` | Play a song from YouTube | `/play song: Never Gonna Give You Up` |
| `/pause` | Pause current playback | `/pause` |
| `/resume` | Resume paused playback | `/resume` |
| `/skip` | Skip to next song | `/skip` |
| `/stop` | Stop playback and clear queue | `/stop` |
| `/loop` | Toggle loop modes | `/loop mode: Queue` |
| `/volume` | Adjust playback volume | `/volume level: 75` |
| `/forward` | Skip forward by seconds | `/forward seconds: 30` |
| `/backward` | Rewind by seconds | `/backward seconds: 15` |
| `/queue` | Display current queue | `/queue` |
| `/nowplaying` | Show currently playing song | `/nowplaying` |
| `/remove` | Remove song from queue | `/remove position: 3` |
| `/shuffle` | Shuffle the queue | `/shuffle` |

### Voice Channel Control Commands

| Command | Description | Permission Required |
|---------|-------------|---------------------|
| `/mute` | Server mute a user | Moderate Members |
| `/unmute` | Unmute a user | Moderate Members |
| `/deafen` | Server deafen a user | Moderate Members |
| `/undeafen` | Undeafen a user | Moderate Members |
| `/disconnect` | Disconnect a user | Move Members |
| `/move` | Move user to different channel | Move Members |

### Voice Channel Management Commands

| Command | Description | Permission Required |
|---------|-------------|---------------------|
| `/vcreate` | Create a new voice channel | Manage Channels |
| `/vdelete` | Delete a voice channel | Manage Channels |
| `/vlock` | Lock voice channel | Manage Channels |
| `/vunlock` | Unlock voice channel | Manage Channels |
| `/vlimit` | Set user limit | Manage Channels |
| `/vrename` | Rename voice channel | Manage Channels |
| `/invite` | Give user permission to join locked channel | Manage Channels |

### Utility Commands

| Command | Description |
|---------|-------------|
| `/join` | Make bot join your voice channel |
| `/leave` | Make bot leave voice channel |
| `/lyrics` | Fetch song lyrics |
| `/help` | Display all commands |

## Project Structure

```
discord-music-bot/
├── commands/          # Slash command files
│   ├── play.js
│   ├── pause.js
│   ├── resume.js
│   └── ...
├── events/            # Event handlers
│   ├── ready.js
│   └── interactionCreate.js
├── utils/             # Utility modules
│   ├── queue.js       # Queue management
│   ├── music.js       # Music playback functions
│   ├── embeds.js      # Embed message creators
│   └── permissions.js # Permission checks
├── config.json        # Bot configuration
├── .env.example       # Environment variables template
├── .gitignore         # Git ignore file
├── package.json       # Dependencies
├── deploy-commands.js # Command deployment script
├── index.js           # Main bot file
└── README.md          # This file
```

## Configuration

### config.json

```json
{
  "prefix": "!",
  "defaultVolume": 50,
  "autoLeave": true,
  "autoLeaveCooldown": 300000,
  "maxQueueSize": 100,
  "embedColor": "#0099ff"
}
```

### Environment Variables (.env)

```
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_client_id_here
YOUTUBE_API_KEY=your_youtube_api_key_here (optional)
GENIUS_API_KEY=your_genius_api_key_here (optional)
```

## Troubleshooting

### Bot doesn't respond to commands
- Make sure you've run `node deploy-commands.js` to register commands
- Commands can take up to 1 hour to propagate globally
- Try restarting Discord or waiting a few minutes

### Bot can't join voice channel
- Ensure the bot has "Connect" and "Speak" permissions
- Check that you're in a voice channel when using `/join` or `/play`
- Verify the bot has proper permissions in the channel

### Audio playback issues
- Make sure FFmpeg is installed or the `ffmpeg-static` package is working
- Check your internet connection
- Some YouTube videos may be restricted or unavailable

### Permission errors
- Verify the bot has the required permissions in your server
- Check that you have the necessary permissions to use certain commands
- Ensure the bot role is positioned above user roles in the role hierarchy

## Dependencies

- **discord.js** - Discord API wrapper
- **@discordjs/voice** - Voice connection handling
- **@discordjs/opus** - Audio encoding
- **play-dl** - YouTube and other platform streaming
- **ffmpeg-static** - FFmpeg binary for audio processing
- **dotenv** - Environment variable management
- **axios** - HTTP requests for lyrics API

## License

MIT License - feel free to use and modify as needed.

## Support

For issues, questions, or contributions, please open an issue on the repository.

## Notes

- The bot requires FFmpeg for audio processing. The `ffmpeg-static` package includes a pre-built binary, but you may need to install FFmpeg system-wide for better compatibility.
- Some features like seeking (forward/backward) require position tracking which is not fully implemented in this version.
- Lyrics are fetched from a free API (lyrics.ovh) and may not always be available for all songs.
- The bot auto-disconnects after 5 minutes of inactivity by default (configurable in config.json).
