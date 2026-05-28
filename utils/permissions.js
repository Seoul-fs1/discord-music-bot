/**
 * Permission Utility Functions
 * Checks user permissions for commands
 */

const { PermissionFlagsBits } = require('discord.js');

/**
 * Check if user has required permission
 */
function hasPermission(member, permission) {
  if (!member) return false;
  return member.permissions.has(permission);
}

/**
 * Check if user can manage channels
 */
function canManageChannels(member) {
  return hasPermission(member, PermissionFlagsBits.ManageChannels);
}

/**
 * Check if user can moderate members
 */
function canModerateMembers(member) {
  return hasPermission(member, PermissionFlagsBits.ModerateMembers);
}

/**
 * Check if user can move members
 */
function canMoveMembers(member) {
  return hasPermission(member, PermissionFlagsBits.MoveMembers);
}

/**
 * Check if user can manage voice states
 */
function canManageVoiceStates(member) {
  return hasPermission(member, PermissionFlagsBits.ManageRoles) || 
         canModerateMembers(member) || 
         canMoveMembers(member);
}

module.exports = {
  hasPermission,
  canManageChannels,
  canModerateMembers,
  canMoveMembers,
  canManageVoiceStates
};
