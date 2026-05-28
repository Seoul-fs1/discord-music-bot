/**
 * Interaction Create Event Handler
 * Handles slash commands and button interactions
 */

const { Events, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');

// Load commands
const commandsPath = path.join(__dirname, '../commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

const commands = new Collection();
for (const file of commandFiles) {
  const filePath = path.join(commandsPath, file);
  const command = require(filePath);
  if ('data' in command && 'execute' in command) {
    commands.set(command.data.name, command);
  }
}

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction) {
    // Handle slash commands
    if (interaction.isChatInputCommand()) {
      const command = commands.get(interaction.commandName);

      if (!command) {
        console.error(`No command matching ${interaction.commandName} was found.`);
        return;
      }

      try {
        await command.execute(interaction);
      } catch (error) {
        console.error(`Error executing ${interaction.commandName}:`, error);
        
        const errorMessage = { 
          content: 'There was an error while executing this command!', 
          ephemeral: true 
        };
        
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(errorMessage);
        } else {
          await interaction.reply(errorMessage);
        }
      }
    }
    // Handle button interactions
    else if (interaction.isButton()) {
      const guildId = interaction.guild.id;
      const queue = require('../utils/queue');
      const { pause, resume, skip, stop } = require('../utils/music');
      const { createErrorEmbed, createSuccessEmbed } = require('../utils/embeds');

      const buttonId = interaction.customId;

      try {
        switch (buttonId) {
          case 'music_pause':
            const pauseResult = pause(guildId);
            if (pauseResult.error) {
              await interaction.reply({ 
                embeds: [createErrorEmbed(pauseResult.error)], 
                ephemeral: true 
              });
            } else {
              await interaction.reply({ 
                embeds: [createSuccessEmbed('Playback paused')], 
                ephemeral: true 
              });
            }
            break;

          case 'music_resume':
            const resumeResult = resume(guildId);
            if (resumeResult.error) {
              await interaction.reply({ 
                embeds: [createErrorEmbed(resumeResult.error)], 
                ephemeral: true 
              });
            } else {
              await interaction.reply({ 
                embeds: [createSuccessEmbed('Playback resumed')], 
                ephemeral: true 
              });
            }
            break;

          case 'music_skip':
            const skipResult = await skip(guildId, interaction);
            if (skipResult.error) {
              await interaction.reply({ 
                embeds: [createErrorEmbed(skipResult.error)], 
                ephemeral: true 
              });
            } else {
              await interaction.reply({ 
                embeds: [createSuccessEmbed('Skipped to next song')], 
                ephemeral: true 
              });
            }
            break;

          case 'music_stop':
            const stopResult = stop(guildId);
            if (stopResult.error) {
              await interaction.reply({ 
                embeds: [createErrorEmbed(stopResult.error)], 
                ephemeral: true 
              });
            } else {
              await interaction.reply({ 
                embeds: [createSuccessEmbed('Playback stopped')], 
                ephemeral: true 
              });
            }
            break;

          default:
            await interaction.reply({ 
              content: 'Unknown button interaction', 
              ephemeral: true 
            });
        }
      } catch (error) {
        console.error('Error handling button interaction:', error);
        await interaction.reply({ 
          content: 'There was an error processing this button!', 
          ephemeral: true 
        });
      }
    }
  }
};
