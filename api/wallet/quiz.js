import { getSessionUser } from '../_lib/auth.js';
import { QUIZ_ANSWER_KEY, QUIZ_BONUS_PER_CORRECT } from '../_lib/catalog.js';
import { getReadySql, getWalletSnapshot } from '../_lib/db.js';
import { handleApiError, readJsonBody, requireMethod, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'POST')) return;

  try {
    const sql = await getReadySql();
    const user = await getSessionUser(req, sql);
    if (!user) {
      return sendJson(res, 401, { error: 'Silakan masuk terlebih dahulu untuk mengklaim bonus kuis.' });
    }

    const body = await readJsonBody(req);
    const answers = body.answers;
    if (!Array.isArray(answers) || answers.length !== QUIZ_ANSWER_KEY.length) {
      return sendJson(res, 400, { error: 'Jawaban kuis tidak lengkap.' });
    }

    let score = 0;
    answers.forEach((choice, idx) => {
      if (Number(choice) === QUIZ_ANSWER_KEY[idx].correctIndex) {
        score += 1;
      }
    });

    const totalQuestions = QUIZ_ANSWER_KEY.length;
    const potentialBonus = score * QUIZ_BONUS_PER_CORRECT;

    await sql`
      INSERT INTO wallets (user_id)
      VALUES (${user.id})
      ON CONFLICT (user_id) DO NOTHING
    `;

    let awardedBonus = 0;
    let alreadyClaimed = false;

    if (potentialBonus > 0) {
      const claimRows = await sql`
        WITH claimed AS (
          UPDATE wallets
          SET
            balance = balance + ${potentialBonus},
            quiz_claimed = true,
            quiz_best_score = GREATEST(quiz_best_score, ${score}),
            updated_at = now()
          WHERE user_id = ${user.id} AND quiz_claimed = false
          RETURNING user_id
        )
        INSERT INTO transactions (user_id, type, title, detail, amount, bottles, weight_grams)
        SELECT
          user_id,
          'quiz',
          'Bonus Kuis Edukasi EcoBottle',
          ${`Skor ${score}/${totalQuestions} jawaban benar`},
          ${potentialBonus},
          0,
          0
        FROM claimed
        RETURNING id
      `;

      if (claimRows.length > 0) {
        awardedBonus = potentialBonus;
      } else {
        alreadyClaimed = true;
        await sql`
          UPDATE wallets
          SET quiz_best_score = GREATEST(quiz_best_score, ${score}), updated_at = now()
          WHERE user_id = ${user.id}
        `;
      }
    } else {
      const statusRows = await sql`
        SELECT quiz_claimed FROM wallets WHERE user_id = ${user.id} LIMIT 1
      `;
      alreadyClaimed = Boolean(statusRows[0]?.quiz_claimed);
    }

    const wallet = await getWalletSnapshot(sql, user.id);
    return sendJson(res, 200, {
      score,
      totalQuestions,
      bonusAmount: awardedBonus,
      alreadyClaimed,
      wallet,
    });
  } catch (err) {
    handleApiError(res, err);
  }
}
