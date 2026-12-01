import { EmbedBuilder } from "discord.js";

/**
 * Sends a soft-warning notification via DM and optionally logs/notifies in a channel.
 *
 * @param {Object} options
 * @param {import("discord.js").Guild} options.guild
 * @param {import("discord.js").User} options.targetUser
 * @param {import("discord.js").User | null} [options.moderator]
 * @param {string} [options.reason]
 * @param {number} [options.softWarnCount]
 * @param {import("discord.js").TextChannel | null} [options.logChannel]
 * @param {string | null} [options.bannerUrl]
 * @returns {Promise<{ dmSent: boolean, channelSent: boolean }>}
 */
export async function notifySoftWarn({
  guild,
  targetUser,
  moderator = null,
  reason = "لم يتم تحديد سبب",
  softWarnCount = 1,
  logChannel = null,
  bannerUrl = null,
}) {
  let dmSent = false;
  let channelSent = false;

  const dmEmbed = new EmbedBuilder()
    .setColor(0xf59e0b)
    .setTitle("تنبيه إشرافي (Soft Warning)")
    .setDescription(
      `# لقد تلقيت تنبيهاً إشرافياً في **${guild?.name ?? "الخادم"}**\n\n` +
        `**السبب:** ${reason}\n` +
        `**عدد التنبيهات الحالية:** ${softWarnCount}`
    )
    .setTimestamp();

  if (bannerUrl) {
    dmEmbed.setImage(bannerUrl);
  }

  try {
    await targetUser.send({ embeds: [dmEmbed] });
    dmSent = true;
  } catch {
    dmSent = false;
  }

  if (logChannel && typeof logChannel.send === "function") {
    const modEmbed = new EmbedBuilder()
      .setColor(0xf59e0b)
      .setTitle("إشعار Soft Warn")
      .setDescription(
        `# تم إرسال تنبيه Soft Warn\n\n` +
          `**العضو:** ${targetUser} (\`${targetUser.id}\`)\n` +
          `**المشرف:** ${moderator ? `${moderator} (\`${moderator.id}\`)` : "غير محدد"}\n` +
          `**السبب:** ${reason}\n` +
          `**إجمالي Soft Warns:** ${softWarnCount}\n` +
          `**حالة الرسالة الخاصة (DM):** ${dmSent ? "تم الإرسال ✅" : "تعذر الإرسال ❌"}`
      )
      .setTimestamp();

    if (bannerUrl) {
      modEmbed.setImage(bannerUrl);
    }

    try {
      await logChannel.send({ embeds: [modEmbed] });
      channelSent = true;
    } catch {
      channelSent = false;
    }
  }

  return { dmSent, channelSent };
}

export default notifySoftWarn;
