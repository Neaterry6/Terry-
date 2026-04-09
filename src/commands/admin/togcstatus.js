/**
 * Admin command: post group status (text or quoted media)
 * Aliases: groupstatus, togstatus, gstatus
 */
module.exports = {
  name: 'togcstatus',
  aliases: ['groupstatus', 'togstatus', 'gstatus'],
  category: 'admin',
  description: 'Post text or quoted media as a group status update.',
  groupOnly: true,
  adminOnly: true,

  /**
   * @param {object} ctx
   * @param {import('@whiskeysockets/baileys').WASocket} ctx.sock
   * @param {object} ctx.m
   * @param {string[]} [ctx.args]
   * @param {string} [ctx.text]
   * @param {string} [ctx.prefix]
   * @param {string} [ctx.command]
   * @param {(msg:string)=>any} ctx.reply
   */
  async execute({ sock, m, args = [], text = '', prefix = '.', command = 'gstatus', reply }) {
    if (!m?.isGroup) {
      return reply('👥 *Group Status*\n\nThis command can only be used in groups.');
    }

    const quoted = m?.quoted;
    const content = (text || args.join(' ') || '').trim();

    if (!quoted && !content) {
      return reply(
        [
          '📢 *Group Status*',
          '',
          'Reply to an image/video/audio, or provide text to post as group status.',
          `Example: ${prefix}${command} Hello group!`
        ].join('\n')
      );
    }

    try {
      await sock.sendMessage(m.chat, { react: { text: '📢', key: m.key } });

      if (!quoted && content) {
        await sock.sendMessage(m.chat, {
          groupStatusMessageV2: {
            message: {
              extendedTextMessage: {
                text: content,
                backgroundArgb: 0xff000000,
                textArgb: 0xffffffff,
                font: 1,
                contextInfo: {
                  mentionedJid: [],
                  isGroupStatus: true
                }
              }
            }
          }
        });

        await sock.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
        return reply('📢 *Group Status*\n\nText status posted!');
      }

      const mime = quoted?.mimetype || quoted?.msg?.mimetype || '';

      if (/image/i.test(mime)) {
        const media = await quoted.download();
        await sock.sendMessage(m.chat, {
          image: media,
          caption: content || '',
          contextInfo: { isGroupStatus: true }
        });
      } else if (/video/i.test(mime)) {
        const media = await quoted.download();
        await sock.sendMessage(m.chat, {
          video: media,
          caption: content || '',
          contextInfo: { isGroupStatus: true }
        });
      } else if (/audio/i.test(mime)) {
        const media = await quoted.download();
        await sock.sendMessage(m.chat, {
          audio: media,
          mimetype: mime || 'audio/mpeg',
          ptt: false,
          contextInfo: { isGroupStatus: true }
        });
      } else {
        await sock.sendMessage(m.chat, {
          groupStatusMessageV2: {
            message: {
              extendedTextMessage: {
                text: quoted?.text || content || '',
                backgroundArgb: 0xff000000,
                textArgb: 0xffffffff,
                font: 1,
                contextInfo: { isGroupStatus: true }
              }
            }
          }
        });
      }

      await sock.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
      return reply('📢 *Group Status*\n\nStatus posted successfully.');
    } catch (error) {
      await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
      return reply(`❌ *Group Status Error:* ${error.message || error}`);
    }
  }
};
