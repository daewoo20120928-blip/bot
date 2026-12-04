const express = require('express');
const axios = require('axios');
const session = require('express-session');

const app = express();

// Railway 프록시 환경에서 세션 쿠키가 정상 작동하도록 설정
app.set('trust proxy', 1);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: process.env.SESSION_SECRET || 'khc_railway_secret_9988',
    resave: false,
    saveUninitialized: true,
    cookie: {
        secure: process.env.NODE_ENV === 'production'
    }
}));

// Railway Variables(환경변수)에서 값을 불러옵니다
const CONFIG = {
    CLIENT_ID: process.env.CLIENT_ID,
    CLIENT_SECRET: process.env.CLIENT_SECRET,
    REDIRECT_URI: process.env.REDIRECT_URI,
    BOT_TOKEN: process.env.BOT_TOKEN,
    GUILD_ID: process.env.GUILD_ID,
    ROLE_ID: process.env.ROLE_ID
};

// 토스 감성 공통 HTML 레이아웃 (카드 스프링 등장 + 버튼 튕김 애니메이션 포함)
function renderTossPage(title, contentHtml) {
    return `
    <!DOCTYPE html>
    <html lang="ko">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title}</title>
        <style>
            @import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css');

            * {
                box-sizing: border-box;
                font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, system-ui, Roboto, sans-serif;
            }

            body {
                background-color: #f2f4f6;
                margin: 0;
                padding: 20px;
                display: flex;
                justify-content: center;
                align-items: center;
                min-height: 100vh;
                color: #191f28;
            }

            /* 화면 열릴 때 아래에서 위로 톡 튀어나오는 스프링 애니메이션 */
            @keyframes popUpBounce {
                0% {
                    opacity: 0;
                    transform: translateY(35px) scale(0.92);
                }
                60% {
                    opacity: 1;
                    transform: translateY(-6px) scale(1.02);
                }
                100% {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }
            }

            .card {
                background: #ffffff;
                width: 100%;
                max-width: 420px;
                padding: 36px 28px;
                border-radius: 28px;
                box-shadow: 0 12px 32px rgba(0, 0, 0, 0.06);
                text-align: center;
                animation: popUpBounce 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;
            }

            .badge {
                display: inline-block;
                background: #e8f3ff;
                color: #3182f6;
                font-size: 13px;
                font-weight: 700;
                padding: 6px 12px;
                border-radius: 20px;
                margin-bottom: 14px;
            }

            h2 {
                font-size: 24px;
                font-weight: 700;
                margin: 0 0 10px 0;
                letter-spacing: -0.5px;
                color: #191f28;
            }

            p {
                font-size: 15px;
                color: #4e5968;
                line-height: 1.55;
                margin: 0 0 24px 0;
                word-break: keep-all;
            }

            /* 인증 문장 박스 (클릭 시 복사 + 튕김) */
            .code-box {
                background: #f9fafb;
                border: 1.5px solid #e5e8eb;
                color: #191f28;
                padding: 18px;
                font-size: 16px;
                font-weight: 700;
                border-radius: 16px;
                margin-bottom: 8px;
                cursor: pointer;
                transition: transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275), border-color 0.2s, background-color 0.2s;
                user-select: all;
            }

            .code-box:hover {
                border-color: #3182f6;
                background: #f4f9ff;
                transform: scale(1.02);
            }

            .code-box:active {
                transform: scale(0.96);
            }

            .copy-hint {
                font-size: 12px;
                color: #8b95a1;
                margin-bottom: 22px;
                display: block;
            }

            input[type="text"] {
                width: 100%;
                padding: 16px;
                font-size: 16px;
                font-weight: 500;
                background: #f9fafb;
                border: 1.5px solid #e5e8eb;
                border-radius: 16px;
                margin-bottom: 14px;
                outline: none;
                transition: all 0.2s ease;
            }

            input[type="text"]:focus {
                background: #ffffff;
                border-color: #3182f6;
                box-shadow: 0 0 0 4px rgba(49, 130, 246, 0.12);
            }

            /* 토스 블루 튕기는 버튼 */
            .toss-btn {
                display: block;
                width: 100%;
                background-color: #3182f6;
                color: #ffffff;
                border: none;
                padding: 16px;
                font-size: 16px;
                font-weight: 700;
                border-radius: 16px;
                text-decoration: none;
                cursor: pointer;
                transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), background-color 0.2s, box-shadow 0.2s;
            }

            .toss-btn:hover {
                background-color: #1b64da;
                transform: translateY(-2px) scale(1.03);
                box-shadow: 0 8px 20px rgba(49, 130, 246, 0.28);
            }

            .toss-btn:active {
                transform: translateY(1px) scale(0.95);
            }

            .discord-btn {
                background-color: #5865F2;
            }

            .discord-btn:hover {
                background-color: #4752c4;
                box-shadow: 0 8px 20px rgba(88, 101, 242, 0.28);
            }

            .success-icon {
                width: 64px;
                height: 64px;
                background: #e8f3ff;
                color: #3182f6;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 32px;
                margin: 0 auto 20px auto;
                animation: popUpBounce 0.7s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
            }
        </style>
    </head>
    <body>
        <div class="card">
            ${contentHtml}
        </div>
        <script>
            function copyCode(text) {
                navigator.clipboard.writeText(text).then(() => {
                    const hint = document.getElementById('copyHint');
                    if (hint) {
                        hint.innerText = '복사 완료! 로블록스 소개란에 붙여넣으세요.';
                        hint.style.color = '#3182f6';
                        hint.style.fontWeight = '600';
                    }
                });
            }
        </script>
    </body>
    </html>
    `;
}

// 1. 메인 인증 페이지
app.get('/', (req, res) => {
    const discordUser = req.session.discordUser;

    if (!discordUser) {
        const authUrl = `https://discord.com/api/oauth2/authorize?client_id=${CONFIG.CLIENT_ID}&redirect_uri=${encodeURIComponent(CONFIG.REDIRECT_URI)}&response_type=code&scope=identify`;
        return res.send(renderTossPage('KHC 서버 인증', `
            <span class="badge">KHC 통합 인증</span>
            <h2>간편하게 시민 인증하기</h2>
            <p>디스코드 계정과 로블록스 프로필을 연동해<br><b>동탄시민</b> 역할과 닉네임을 자동으로 받아보세요.</p>
            <a href="${authUrl}" class="toss-btn discord-btn">Discord로 계속하기</a>
        `));
    }

    if (!req.session.verifyCode) {
        const words = ['사과', '바나나', '동탄', '고양이', '강아지', '하늘', '구름', '자동차', '기차', '우주'];
        const randomWords = Array.from({ length: 4 }, () => words[Math.floor(Math.random() * words.length)]).join(' ');
        req.session.verifyCode = `KHC인증: ${randomWords}`;
    }

    res.send(renderTossPage('로블록스 프로필 인증', `
        <span class="badge">${discordUser.username}님 환영해요</span>
        <h2>로블록스 소개글 인증</h2>
        <p>아래 문장을 눌러 복사한 뒤, 본인의 <b>로블록스 프로필 소개(About)</b> 칸에 붙여넣고 저장해 주세요.</p>
        
        <div class="code-box" onclick="copyCode('${req.session.verifyCode}')">
            ${req.session.verifyCode}
        </div>
        <span id="copyHint" class="copy-hint">위 박스를 터치하면 자동으로 복사됩니다</span>

        <form action="/verify" method="POST">
            <input type="text" name="robloxUsername" placeholder="로블록스 아이디 입력 (예: seoyun1122)" required autocomplete="off">
            <button type="submit" class="toss-btn">인증 완료 확인</button>
        </form>
    `));
});

// 2. 디스코드 OAuth2 로그인 콜백
app.get('/auth/discord/callback', async (req, res) => {
    const code = req.query.code;
    if (!code) return res.redirect('/');

    try {
        const tokenRes = await axios.post('https://discord.com/api/oauth2/token', new URLSearchParams({
            client_id: CONFIG.CLIENT_ID,
            client_secret: CONFIG.CLIENT_SECRET,
            grant_type: 'authorization_code',
            code: code,
            redirect_uri: CONFIG.REDIRECT_URI
        }), {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });

        const userRes = await axios.get('https://discord.com/api/users/@me', {
            headers: { Authorization: `Bearer ${tokenRes.data.access_token}` }
        });

        req.session.discordUser = userRes.data;
        res.redirect('/');
    } catch (err) {
        console.error(err.response?.data || err.message);
        res.send(renderTossPage('로그인 오류', `
            <h2>로그인에 실패했어요</h2>
            <p>디스코드 연동 중 문제가 발생했습니다.<br>잠시 후 다시 시도해 주세요.</p>
            <a href="/" class="toss-btn">처음으로 돌아가기</a>
        `));
    }
});

// 3. 로블록스 소개글 검증 및 디스코드 반영
app.post('/verify', async (req, res) => {
    const discordUser = req.session.discordUser;
    const verifyCode = req.session.verifyCode;
    const robloxUsername = req.body.robloxUsername.trim();

    if (!discordUser || !verifyCode) return res.redirect('/');

    try {
        const searchRes = await axios.post('https://users.roblox.com/v1/usernames/users', {
            usernames: [robloxUsername],
            excludeBannedUsers: true
        });

        if (!searchRes.data.data || searchRes.data.data.length === 0) {
            return res.send(renderTossPage('닉네임 확인 필요', `
                <h2>유저를 찾을 수 없어요</h2>
                <p>입력하신 <b>${robloxUsername}</b> 닉네임이<br>로블록스에 존재하지 않습니다. 다시 확인해 주세요.</p>
                <button onclick="history.back()" class="toss-btn">다시 입력하기</button>
            `));
        }

        const robloxUser = searchRes.data.data[0];
        const robloxId = robloxUser.id;
        const exactRobloxName = robloxUser.name;

        const profileRes = await axios.get(`https://users.roblox.com/v1/users/${robloxId}`);
        const description = profileRes.data.description || '';

        if (!description.includes(verifyCode)) {
            return res.send(renderTossPage('소개글 확인 필요', `
                <h2>인증 문장이 보이지 않아요</h2>
                <p>로블록스 프로필 소개란에 문장을 붙여넣고<br><b>저장</b>을 눌렀는지 한 번 더 확인해 주세요.</p>
                <button onclick="history.back()" class="toss-btn">다시 확인하기</button>
            `));
        }

        const memberRes = await axios.get(`https://discord.com/api/v10/guilds/${CONFIG.GUILD_ID}/members/${discordUser.id}`, {
            headers: { Authorization: `Bot ${CONFIG.BOT_TOKEN}` }
        });
        const currentRoles = memberRes.data.roles || [];
        const updatedRoles = Array.from(new Set([...currentRoles, CONFIG.ROLE_ID]));

        const newNickname = `${exactRobloxName} • 동탄시민`;

        await axios.patch(
            `https://discord.com/api/v10/guilds/${CONFIG.GUILD_ID}/members/${discordUser.id}`,
            {
                nick: newNickname,
                roles: updatedRoles
            },
            {
                headers: {
                    Authorization: `Bot ${CONFIG.BOT_TOKEN}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        res.send(renderTossPage('인증 완료', `
            <div class="success-icon">✓</div>
            <span class="badge">KHC 시민 등록 완료</span>
            <h2>인증이 완료되었어요!</h2>
            <p>디스코드 닉네임이 <b>${newNickname}</b>(으)로 변경되었고,<br><b>동탄시민</b> 역할이 지급되었습니다.</p>
        `));
    } catch (err) {
        console.error(err.response?.data || err.message);
        res.send(renderTossPage('처리 오류', `
            <h2>반영 중 문제가 발생했어요</h2>
            <p>KHC 디스코드 서버에 접속해 있는지 확인해 주세요.<br>(관리자 권한 문제일 경우 운영진에게 문의해 주세요.)</p>
            <button onclick="history.back()" class="toss-btn">돌아가기</button>
        `));
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`인증 서버 실행 중 (포트: ${PORT})`);
});
