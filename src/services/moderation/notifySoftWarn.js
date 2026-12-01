import { EmbedBuilder } from 'discord.js';
import { logger } from '../../utils/logger.js';

const RED_COLOR = 0xdc2626;
const AMBER_COLOR = 0xf59e0b;
const LAW_BANNER_URL = 'https://example.com/law-applies-to-all.png';

/**
 * Sends a soft-warning DM notification to the target user.
 *
 * @param {import('discord.js').User} target
 * @param {Object} [details]
 * @param {string} [details.guildName]
 * @param {string} [details.moderatorTag]
 * @param {string} [details.reason]
 * @param {number} [details.softCount]
 * @param {number} [details.threshold]
 * @param {string | number | null} [details.warningId]
 * @param {boolean} [details.escalated]
 * @param {number | null} [details.officialTotalCount]
 * @returns {Promise<{ delivered: boolean }>}
 */
export async function notifySoftWarn(target, details = {}) {
    if (!target || typeof target.send !== 'function') {
        return { delivered: false };
    }

    const {
        guildName = 'الخادم',
        moderatorTag = 'إدارة السيرفر',
        reason = 'لم يتم تحديد سبب',
        softCount = 1,
        threshold = 3,
        warningId = null,
        escalated = false,
        officialTotalCount = null,
    } = details;

    const lines = [
        `## السيرفر: **${guildName}**`,
        `## المشرف: **${moderatorTag}**`,
        `## السبب: ${reason}`,
        `## التحذيرات الخفيفة الحالية: **${softCount} / ${threshold}**`,
    ];

    if (warningId) {
        lines.push(`## رقم السجل: \`${warningId}\``);
    }

    if (escalated) {
        lines.push(
            `## التحويل الرسمي: **تم تحويلك إلى (+1) وورن رسمي**${
                officialTotalCount ? ` — **الإجمالي: ${officialTotalCount}**` : ''
            }`
        );
    }

    const embed = new EmbedBuilder()
        .setColor(escalated ? RED_COLOR : AMBER_COLOR)
        .setTitle(
            escalated
                ? '# 🚨 تنبيه إشرافي وتحويل إلى وورن رسمي'
                : '# ⚠️ تنبيه إشرافي (تحذير خفيف)'
        )
        .setDescription(lines.join('\n'))
        .setImage(LAW_BANNER_URL)
        .setTimestamp();

    try {
        await target.send({ embeds: [embed] });
        return { delivered: true };
    } catch (error) {
        logger.debug?.('Failed to send softwarn DM to user', {
            userId: target.id,
            error: error?.message,
        });
        return { delivered: false };
    }
}

export default notifySoftWarn;
