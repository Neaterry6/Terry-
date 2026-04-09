/**
 * Owner command: generate WhatsApp pair code
 */
module.exports = {
  name: 'pair',
  aliases: ['paircode', 'linkdevice'],
  category: 'owner',
  description: 'Generate a WhatsApp pairing code for a phone number.',
  ownerOnly: true,

  /**
   * @param {object} ctx
   * @param {import('@whiskeysockets/baileys').WASocket} ctx.sock
   * @param {string[]} [ctx.args]
   * @param {boolean} [ctx.isOwner]
   * @param {string} [ctx.prefix]
   * @param {string} [ctx.command]
   * @param {(msg:string)=>any} ctx.reply
   */
  async execute({ sock, args = [], isOwner, prefix = '.', command = 'pair', reply }) {
    if (!isOwner) {
      return reply('👑 This command is only for bot owner!');
    }

    if (!sock || typeof sock.requestPairingCode !== 'function') {
      return reply('❌ Pairing not enabled. Start Baileys with usePairingCode: true.');
    }

    const phone = args.join('').replace(/[^\d]/g, '');

    if (!phone || phone.length < 10) {
      return reply(
        [
          '📱 *Pair Device*',
          '',
          `Use: ${prefix}${command} 2348012345678`,
          'Use your full international number (without + or spaces).'
        ].join('\n')
      );
    }

    try {
      const rawCode = await sock.requestPairingCode(phone);
      const pairCode = rawCode?.match(/.{1,4}/g)?.join('-') || rawCode;

      return reply(
        [
          '🔷 *Pair Code:*',
          pairCode,
          '',
          '🔷 *How to Link:*',
          '1. Open WhatsApp on your phone.',
          '2. Go to Settings > Linked Devices.',
          '3. Tap Link a Device then Link with phone number.',
          '4. Enter the pair code above.',
          '5. Or tap the WhatsApp notification sent to your phone.',
          '',
          '⏳ Code expires in ~2 minutes.'
        ].join('\n')
      );
    } catch (error) {
      return reply(`❌ Failed to generate pair code: ${error.message || error}`);
    }
  }
};
