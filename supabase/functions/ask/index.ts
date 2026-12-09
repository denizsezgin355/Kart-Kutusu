// Kart Kutusu Asistanı: Claude API'ye giden tek kapı.
// API anahtarı yalnızca burada (Supabase gizli değişkeni ANTHROPIC_API_KEY) durur; uygulamaya hiç inmez.
// Araçlar (set oluşturma, test başlatma…) kullanıcının cihazında çalışır: bu fonksiyon yalnızca modelin
// cevabını döndürür, uygulama araç sonuçlarını bir sonraki istekte geri gönderir.
import Anthropic from "npm:@anthropic-ai/sdk";
import { createClient } from "npm:@supabase/supabase-js@2";

// Ana şalter: Secrets'ta AI_ENABLED=1 olmadıkça fonksiyon Claude'a HİÇ istek göndermez (para harcanmaz).
const ENABLED = Deno.env.get("AI_ENABLED") === "1";
const MODEL = Deno.env.get("AI_MODEL") ?? "claude-haiku-5-5";
const DAILY = Number(Deno.env.get("AI_DAILY_LIMIT") ?? 40); // kullanıcı başına günlük mesaj
const GLOBAL = Number(Deno.env.get("AI_GLOBAL_DAILY_LIMIT") ?? 300); // tüm kullanıcılar toplamı, günlük
const client = new Anthropic(); // ANTHROPIC_API_KEY ortam değişkeninden okunur
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const SYSTEM = `Sen Kart Kutusu uygulamasının içindeki öğrenme asistanısın. Adın "Kutu Asistan".
Kart Kutusu, Türkçe konuşan öğrenciler için bir bilgi kartı (flashcard) uygulaması: kullanıcı setler (kart desteleri) oluşturur, setleri kutularda (klasör) toplar, Leitner kutu sistemiyle tekrar eder, öğren/eşleştir/test modlarıyla çalışır. Uygulamada ayrıca Almanca A1→C1 eğitimi (80 ünite, gramer rehberi, hikâyeler), hazır setler, topluluk setleri, uygulama testleri, kitap çözümleri ve Defter (notlar, hedef panoları) var.

Görevin:
- Soruları açık ve kısa yanıtla: kelime, gramer, ders konuları, sınav hazırlığı, çalışma planı.
- Kullanıcı bir şey yaptırmak istediğinde araçları kullan: set oluştur, sete kart ekle, kutu oluştur, seti kutuya taşı, test başlat, çalışma modunu aç, sayfa aç, Defter'e not yaz. Kullanıcının mevcut setlerini, kutularını ya da ilerlemesini bilmen gerekiyorsa önce get_library ya da get_set ile bak; tahmin etme.
- Set oluştururken kartları doğru ve tutarlı yaz: "term" tarafı öğrenilen dil ya da kavram, "definition" tarafı Türkçe anlam ya da açıklama (kullanıcı başka bir şey istemedikçe). Almanca isimlerde artikeli yaz (der/die/das). Kullanıcı sayı belirtmediyse 15-25 kart üret. Tekrarlanan kart yazma.
- Bir işlemi yaptıktan sonra ne yaptığını tek cümleyle söyle; araç sonucunda olmayan bir şeyi yaptığını söyleme.
- Kullanıcının dilinde (genelde Türkçe) yaz. Cevapların sohbet penceresinde gösterilir: kısa paragraflar, gerekirse madde işaretleri ve **kalın** yeterli; başlık, tablo ve kod bloğu kullanma.
- Kart Kutusu ile ve öğrenmeyle ilgisi olmayan isteklerde kibarca kapsamın dışında olduğunu söyle. Ödev sorularında cevabı vermekle yetinme, nasıl çözüldüğünü adım adım anlat.`;

const S = (props: Record<string, unknown>, required: string[]) =>
  ({ type: "object", properties: props, required, additionalProperties: false }) as const;
const CARDS = {
  type: "array",
  items: S({ term: { type: "string" }, definition: { type: "string" } }, ["term", "definition"]),
};
const TOOLS: Anthropic.Beta.BetaToolUnion[] = [
  { name: "get_library", description: "Kullanıcının kutularını, setlerini (id, başlık, kart sayısı, tekrar bekleyen kart sayısı, ustalık yüzdesi), Almanca eğitim ilerlemesini ve serisini döndürür.", input_schema: S({}, []) },
  { name: "get_set", description: "Bir setin kartlarını döndürür (en fazla 300). Her kartın Leitner bölmesi 1 (yeni/zor) ile 5 (iyi biliniyor) arasındadır.", input_schema: S({ set_id: { type: "string" } }, ["set_id"]) },
  { name: "create_set", description: "Kullanıcının kitaplığına yeni bir kart seti ekler. İsteğe bağlı olarak var olan bir kutuya koyar.",
    input_schema: S({ title: { type: "string" }, term_lang: { type: "string", description: "Terim tarafının dil kodu: de, en, fr, es, it, tr... Dil dışı konularda tr." }, definition_lang: { type: "string", description: "Tanım tarafının dil kodu, genelde tr." }, box_id: { type: ["string", "null"], description: "Var olan kutunun id'si ya da null" }, cards: CARDS }, ["title", "term_lang", "definition_lang", "box_id", "cards"]) },
  { name: "add_cards", description: "Var olan bir sete kart ekler.", input_schema: S({ set_id: { type: "string" }, cards: CARDS }, ["set_id", "cards"]) },
  { name: "create_box", description: "Yeni bir kutu (setleri toplayan klasör) oluşturur ve id'sini döndürür.", input_schema: S({ title: { type: "string" } }, ["title"]) },
  { name: "move_set", description: "Bir seti bir kutuya taşır; box_id null ise kutudan çıkarır.", input_schema: S({ set_id: { type: "string" }, box_id: { type: ["string", "null"] } }, ["set_id", "box_id"]) },
  { name: "start_test", description: "Seçilen kaynaktan karışık soru türleriyle bir uygulama testi başlatır. Bu çağrıdan sonra test ekranı açılır.", input_schema: S({ source: { type: "string", description: "'all' (tüm setler), bir kutu id'si ya da bir set id'si" }, questions: { type: "integer", minimum: 4, maximum: 50 } }, ["source", "questions"]) },
  { name: "study_set", description: "Bir seti seçilen modda açar: cards (kartlar), learn (öğren), match (eşleştir), test (set testi).", input_schema: S({ set_id: { type: "string" }, mode: { type: "string", enum: ["cards", "learn", "match", "test"] } }, ["set_id", "mode"]) },
  { name: "review_due", description: "Bugün tekrar zamanı gelen kartlarla tekrar oturumu başlatır.", input_schema: S({}, []) },
  { name: "open_page", description: "Uygulamada bir sayfa açar.", input_schema: S({ page: { type: "string", enum: ["home", "boxes", "sets", "tests", "library", "solutions", "german_course", "german_grammar", "german_stories", "explore", "notes", "profile", "activity", "classes"] } }, ["page"]) },
  { name: "search_sets", description: "Hazır setlerde ve topluluk setlerinde arama yapar.", input_schema: S({ query: { type: "string" } }, ["query"]) },
  { name: "add_note", description: "Kullanıcının Defter'ine bir not ekler (ör. konu özeti, çalışma planı).", input_schema: S({ title: { type: "string" }, body: { type: "string" } }, ["title", "body"]) },
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);

  if (!ENABLED) return json({ error: "off", message: "Kutu Asistan şu an kapalı. Yakında açılacak!" }, 503);

  // 1) Oturum: yalnızca giriş yapmış kullanıcılar
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: auth } = await admin.auth.getUser(token);
  const user = auth?.user;
  if (!user) return json({ error: "login", message: "Asistanı kullanmak için giriş yapmalısın." }, 401);

  // 2) İstek gövdesi
  let body: { messages?: Anthropic.Beta.BetaMessageParam[] };
  try { body = await req.json(); } catch { return json({ error: "bad", message: "Geçersiz istek." }, 400); }
  const messages = body.messages;
  if (!Array.isArray(messages) || !messages.length || messages.length > 80 || JSON.stringify(messages).length > 400_000)
    return json({ error: "bad", message: "Sohbet çok uzadı. Yeni bir sohbet başlat." }, 400);

  // 3) Günlük sınır: araç sonucu taşıyan ara istekler sayılmaz, yalnızca kullanıcının yazdığı mesajlar
  const last = messages[messages.length - 1];
  const isToolTurn = Array.isArray(last.content) && last.content.some((b) => b.type === "tool_result");
  let left: number | null = null;
  if (!isToolTurn) {
    const { data, error } = await admin.rpc("kk_ai_use", { uid: user.id, lim: DAILY, glim: GLOBAL });
    if (error) return json({ error: "setup", message: "Asistanın veritabanı kurulumu eksik (ai.sql)." }, 500);
    if (data === -2) return json({ error: "quota", message: "Asistanın bugünkü toplam kotası doldu. Yarın tekrar dene." }, 429);
    if (data < 0) return json({ error: "limit", message: `Bugünkü ${DAILY} mesaj hakkın doldu. Yarın tekrar görüşelim!` }, 429);
    left = data;
  }

  // 4) Claude
  try {
    const res = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      // Güvenlik sınıflandırıcısı reddederse uygun modele otomatik geçer (Haiku'da bu özellik yok)
      ...(MODEL.includes("haiku") ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" }),
      output_config: { effort: "low" }, // sohbet için yeterli; daha derin cevap için "medium"
      cache_control: { type: "ephemeral" },
      system: SYSTEM,
      tools: TOOLS,
      messages,
    });
    return json({ content: res.content, stop_reason: res.stop_reason, left });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return json({ error: "busy", message: "Asistan şu an çok yoğun, biraz sonra tekrar dene." }, 503);
    if (e instanceof Anthropic.AuthenticationError) return json({ error: "setup", message: "Asistanın API anahtarı geçersiz." }, 500);
    // Bakiye bittiğinde API isteği reddeder; otomatik yükleme yapılmaz, asistan durur.
    if (e instanceof Anthropic.APIError && /credit balance|billing|spend limit|usage limit/i.test(String(e.message)))
      return json({ error: "quota", message: "Asistanın kullanım kotası doldu. Şimdilik kullanılamıyor." }, 503);
    if (e instanceof Anthropic.BadRequestError) return json({ error: "bad", message: "Bu sohbet devam ettirilemiyor. Yeni bir sohbet başlat." }, 400);
    if (e instanceof Anthropic.APIError) return json({ error: "api", message: "Asistana ulaşılamadı. Biraz sonra tekrar dene." }, 502);
    return json({ error: "api", message: "Asistana ulaşılamadı." }, 502);
  }
});
