const express = require("express");
const EcosystemCard = require("../models/ecosystemCard");
const Translation = require("../models/EcosystemCardTranslation"); 

const router = express.Router();

/* =================================
   GET ALL (có language)
   /api/ecosystem?lang=vi | en
================================= */
router.get("/", async (req, res) => {
  try {
    const cards = await EcosystemCard.findAll({
      order: [["sort_order", "ASC"]],
      include: [
        {
          model: Translation,
          as: "translations", // ⭐ load tất cả
        },
      ],
    });

    const formatted = cards.map((c) => {
      const vi = c.translations.find(t => t.language_code === "vi") || {};
      const en = c.translations.find(t => t.language_code === "en") || {};

      return {
        id: c.id,
        image_url: c.image_url,
        external_link: c.external_link,
        sort_order: c.sort_order,
        is_active: c.is_active,

        group_vi: vi.group_name || "",
        group_en: en.group_name || "",

        title_vi: vi.title || "",
        desc_vi: vi.description || "",

        title_en: en.title || "",
        desc_en: en.description || "",
      };
    });

    res.json({ success: true, data: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});


/* =================================
   CREATE (card + translation)
================================= */
router.post("/create", async (req, res) => {
  try {
    const {
      translations,
      ...cardData
    } = req.body;

    // 1️⃣ tạo card trước
    const card = await EcosystemCard.create(cardData);

    // 2️⃣ tạo translations (vi + en)
    const rows = Object.entries(translations).map(([lang, value]) => ({
      ecosystem_card_id: card.id,
      language_code: lang,
      group_name: value.group_name, // ⭐ THÊM DÒNG NÀY
      title: value.title,
      description: value.description,
    }));


    await Translation.bulkCreate(rows);

    res.json({ success: true, data: card });

  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});


/* =================================
   UPDATE (update card + translation)
================================= */
router.put("/:id", async (req, res) => {
  try {
    const { translations, ...cardData } = req.body;


    await EcosystemCard.update(cardData, {
      where: { id: req.params.id },
    });

    for (const lang in translations) {
      await Translation.upsert({
        ecosystem_card_id: req.params.id,
        language_code: lang,
        group_name: translations[lang].group_name, 
        title: translations[lang].title,
        description: translations[lang].description,
      });
    }

    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});


/* =================================
   DELETE
================================= */
router.delete("/:id", async (req, res) => {
  try {
    await EcosystemCard.destroy({
      where: { id: req.params.id },
    });

    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/* =================================
   GROUPED (có language)
================================= */
router.get("/grouped", async (req, res) => {
  try {
    const lang = req.query.lang || "vi";

    const cards = await EcosystemCard.findAll({
      where: { is_active: true },
      order: [["sort_order", "ASC"]],
      include: [
        {
          model: Translation,
          as: "translations",
          where: { language_code: lang },
        },
      ],
    });

    const grouped = {};

    cards.forEach((c) => {
      const t = c.translations?.[0] || {};

      const groupName = t.group_name || "Khác";

      const item = {
        id: c.id,
        image_url: c.image_url,
        external_link: c.external_link,
        title: t.title || "",
        description: t.description || "",
      };

      if (!grouped[groupName]) grouped[groupName] = [];
      grouped[groupName].push(item);
    });



    res.json({ success: true, data: grouped });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
