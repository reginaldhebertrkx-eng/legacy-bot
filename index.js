const {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    Client,
    EmbedBuilder,
    GatewayIntentBits,
} = require('discord.js');
const fs = require('fs');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});

const TOKEN = process.env.DISCORD_TOKEN;
const ROLES = {
    ksa: '1578700855539142706',
    tr: '1578701337716068382',
    es: '1578700969590394880',
    usa: '1578701216928505917',
};

const CHANNEL_ID = '1509566390695231680';
const MSG_FILE = 'msgid.txt';

client.once('clientReady', async () => {
    console.log(`Bot is online: ${client.user.tag}`);

    try {
        const channel = await client.channels.fetch(CHANNEL_ID);
        if (!channel || !channel.isTextBased() || !('send' in channel)) {
            throw new Error(`Channel ${CHANNEL_ID} is not a text channel.`);
        }

        if (fs.existsSync(MSG_FILE)) {
            const savedId = fs.readFileSync(MSG_FILE, 'utf8').trim();
            if (savedId) {
                try {
                    await channel.messages.fetch(savedId);
                    console.log('Embed already exists, skipping.');
                    return;
                } catch (error) {
                    console.log('Old message not found, sending a new one.');
                }
            }
        }

        const embed = new EmbedBuilder()
            .setTitle('اختر سيرفرك')
            .setDescription('اضغط على الزر للحصول على رولك!')
            .setColor(0x2b2d31);

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('ksa')
                .setLabel('Player KSA 1 🇸🇦')
                .setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
                .setCustomId('tr')
                .setLabel('Player TR 1 🇹🇷')
                .setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
                .setCustomId('es')
                .setLabel('Player ES 1 🇪🇦')
                .setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
                .setCustomId('usa')
                .setLabel('Player USA 1 🇺🇲')
                .setStyle(ButtonStyle.Primary),
        );

        const message = await channel.send({ embeds: [embed], components: [row] });
        fs.writeFileSync(MSG_FILE, message.id);
        console.log('Embed sent and saved.');
    } catch (error) {
        console.error('Failed to create or check the role-selection message:', error);
    }
});

client.on('interactionCreate', async (interaction) => {
    if (!interaction.isButton()) return;

    const roleId = ROLES[interaction.customId];
    if (!roleId) {
        await interaction.reply({ content: 'هذا الزر غير معروف.', ephemeral: true });
        return;
    }

    if (!interaction.inGuild()) {
        await interaction.reply({ content: 'استعمل هذا الزر داخل السيرفر.', ephemeral: true });
        return;
    }

    await interaction.deferReply({ ephemeral: true });

    try {
        const member = await interaction.guild.members.fetch(interaction.user.id);
        for (const id of Object.values(ROLES)) {
            if (member.roles.cache.has(id)) await member.roles.remove(id);
        }
        await member.roles.add(roleId);
        await interaction.editReply({
            content: `تم تعيينك على ${interaction.component.label}`,
        });
    } catch (error) {
        console.error('Failed to assign the selected role:', error);
        await interaction.editReply({ content: 'حدث خطأ، تأكد من صلاحيات البوت.' });
    }
});

if (!TOKEN) {
    throw new Error('Missing DISCORD_TOKEN environment variable.');
}

client.login(TOKEN);