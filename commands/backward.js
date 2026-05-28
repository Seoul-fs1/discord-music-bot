const { SlashCommandBuilder } = require('discord.js');
const queue = require('../utils/queue');
const { seek } = require('../utils/music');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('backward')
    .setDescription('Rewind by specified seconds')
    .addIntegerOption(option =>
      option.setName('seconds')
        .setDescription('Seconds to rewind')
        .setRequired(true)
        .setMinValue(1)
    ),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const seconds = interaction.options.getInteger('seconds');
    const result = seek(guildId, -seconds);

    if (result.error) {
      return interaction.reply({ embeds: [createErrorEmbed(result.error)] });
    }

    await interaction.reply({ 
      embeds: [createSuccessEmbed(`Rewound ${seconds} seconds`)] 
    });
  }
};
