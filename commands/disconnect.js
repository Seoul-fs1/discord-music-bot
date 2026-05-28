const { SlashCommandBuilder } = require('discord.js');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');
const { canMoveMembers } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('disconnect')
    .setDescription('Disconnect a user from voice channel')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User to disconnect')
        .setRequired(true)
    ),

  async execute(interaction) {
    if (!canMoveMembers(interaction.member)) {
      return interaction.reply({ 
        embeds: [createErrorEmbed('You need the "Move Members" permission to use this command')],
        ephemeral: true
      });
    }

    const user = interaction.options.getUser('user');
    const member = await interaction.guild.members.fetch(user.id);

    if (!member.voice.channel) {
      return interaction.reply({ 
        embeds: [createErrorEmbed('User is not in a voice channel')] 
      });
    }

    try {
      await member.voice.disconnect();
      await interaction.reply({ 
        embeds: [createSuccessEmbed(`Disconnected ${user.tag}`)] 
      });
    } catch (error) {
      console.error('Error disconnecting user:', error);
      return interaction.reply({ 
        embeds: [createErrorEmbed(`Failed to disconnect user: ${error.message}`)] 
      });
    }
  }
};
