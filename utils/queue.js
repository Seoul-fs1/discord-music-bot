/**
 * Queue Management System
 * Handles music queue for each guild
 */

class Queue {
  constructor() {
    this.queues = new Map(); // guildId -> queue data
  }

  /**
   * Get or create queue for a guild
   */
  get(guildId) {
    if (!this.queues.has(guildId)) {
      this.queues.set(guildId, {
        songs: [],
        currentIndex: -1,
        volume: 50,
        loop: 'off', // 'off', 'song', 'queue'
        isPlaying: false,
        isPaused: false,
        connection: null,
        player: null,
        resource: null,
        textChannel: null,
        voiceChannel: null,
        lastActivity: Date.now()
      });
    }
    return this.queues.get(guildId);
  }

  /**
   * Add song to queue
   */
  add(guildId, song) {
    const queue = this.get(guildId);
    queue.songs.push(song);
    queue.lastActivity = Date.now();
    return queue;
  }

  /**
   * Remove song from queue at index
   */
  remove(guildId, index) {
    const queue = this.get(guildId);
    if (index < 0 || index >= queue.songs.length) return null;
    
    const removed = queue.songs.splice(index, 1)[0];
    
    // Adjust current index if needed
    if (index <= queue.currentIndex) {
      queue.currentIndex--;
    }
    
    queue.lastActivity = Date.now();
    return removed;
  }

  /**
   * Clear queue
   */
  clear(guildId) {
    const queue = this.get(guildId);
    queue.songs = [];
    queue.currentIndex = -1;
    queue.lastActivity = Date.now();
  }

  /**
   * Get next song in queue
   */
  next(guildId) {
    const queue = this.get(guildId);
    
    if (queue.loop === 'song' && queue.currentIndex >= 0) {
      // Loop current song
      return queue.songs[queue.currentIndex];
    }
    
    queue.currentIndex++;
    
    if (queue.currentIndex >= queue.songs.length) {
      if (queue.loop === 'queue' && queue.songs.length > 0) {
        // Loop entire queue
        queue.currentIndex = 0;
        return queue.songs[0];
      }
      // No more songs
      queue.currentIndex = -1;
      return null;
    }
    
    queue.lastActivity = Date.now();
    return queue.songs[queue.currentIndex];
  }

  /**
   * Get current song
   */
  current(guildId) {
    const queue = this.get(guildId);
    if (queue.currentIndex >= 0 && queue.currentIndex < queue.songs.length) {
      return queue.songs[queue.currentIndex];
    }
    return null;
  }

  /**
   * Shuffle queue
   */
  shuffle(guildId) {
    const queue = this.get(guildId);
    const currentSong = queue.currentIndex >= 0 ? queue.songs[queue.currentIndex] : null;
    const playedSongs = queue.songs.slice(0, queue.currentIndex + 1);
    const unplayedSongs = queue.songs.slice(queue.currentIndex + 1);
    
    // Shuffle only unplayed songs
    for (let i = unplayedSongs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [unplayedSongs[i], unplayedSongs[j]] = [unplayedSongs[j], unplayedSongs[i]];
    }
    
    queue.songs = [...playedSongs, ...unplayedSongs];
    queue.lastActivity = Date.now();
  }

  /**
   * Delete queue for guild
   */
  delete(guildId) {
    this.queues.delete(guildId);
  }

  /**
   * Update last activity timestamp
   */
  updateActivity(guildId) {
    const queue = this.get(guildId);
    queue.lastActivity = Date.now();
  }
}

module.exports = new Queue();
