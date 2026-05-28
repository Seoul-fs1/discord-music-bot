const { SlashCommandBuilder } = require('discord.js');
const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');
const { canModerateMembers } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('undeafen')
    .setDescription('Undeafen a user')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User to undeafen')
        .setRequired(true)
    ),

  async execute(interaction) {
    if (!canModerateMembers(interaction.member)) {
      return interaction.reply({ 
        embeds: [createErrorEmbed('You need the "Moderate Members" permission to use this command')],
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
      await member.voice.setDeaf(false);
      await interaction.reply({ 
        embeds: [createSuccessEmbed(`Undeafened ${user.tag}`)] 
      });
    } catch (error) {
      console.error('Error undeafening user:', error);
      return interaction.reply({ 
        embeds: [createErrorEmbed(`Failed to undeafen user: ${error.message}`)] 
      });
    }
  }
};
