const { SlashCommandBuilder } = require('discord.js');
const queue = require('../utils/queue');
const { createSuccessEmbed } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('loop')
    .setDescription('Toggle loop modes (off, current song, or entire queue)')
    .addStringOption(option =>
      option.setName('mode')
        .setDescription('Loop mode')
        .setRequired(true)
        .addChoices(
          { name: 'Off', value: 'off' },
          { name: 'Song', value: 'song' },
          { name: 'Queue', value: 'queue' }
        )
    ),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const queueData = queue.get(guildId);
    const mode = interaction.options.getString('mode');

    queueData.loop = mode;
    queue.updateActivity(guildId);

    const modeText = mode === 'off' ? 'Off' : mode === 'song' ? 'Current Song' : 'Entire Queue';
    await interaction.reply({ 
      embeds: [createSuccessEmbed(`Loop mode set to: **${modeText}**`)] 
    });
  }
};
