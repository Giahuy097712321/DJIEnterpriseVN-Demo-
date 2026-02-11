const express = require('express');
const router = express.Router();
const sequelize = require('../config/database'); // Đảm bảo import đúng file database.js
const { QueryTypes } = require('sequelize');

// =========================================================
// 1. API LẤY CHI TIẾT ỨNG DỤNG (GET) - ĐÃ FIX LỖI LEVEL
// =========================================================
router.get('/details/:subSlug', async (req, res) => {
    try {
        const { subSlug } = req.params;

        // [SỬA QUAN TRỌNG]: Thêm trường 'level' vào SELECT
        // Nếu thiếu trường này, frontend sẽ không biết để khóa form
        const rows = await sequelize.query(
            `SELECT id, name, description, heroImage, level FROM Industries WHERE slug = ?`, 
            {
                replacements: [subSlug],
                type: QueryTypes.SELECT
            }
        );

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: "Không tìm thấy ứng dụng này trong CSDL." });
        }

        const industry = rows[0];

        // 2. Lấy Điểm mạnh / Điểm yếu
        const metaRows = await sequelize.query(
            `SELECT pain_points, advantages FROM application_metas WHERE industry_id = ?`,
            {
                replacements: [industry.id],
                type: QueryTypes.SELECT
            }
        );

        // 3. Lấy Giải pháp
        const solRows = await sequelize.query(
            `SELECT * FROM application_solutions WHERE industry_id = ? ORDER BY display_order ASC`,
            {
                replacements: [industry.id],
                type: QueryTypes.SELECT
            }
        );

        // Helper parse JSON
        const parseJSON = (data) => {
            if (!data) return [];
            try { return typeof data === 'string' ? JSON.parse(data) : data; } catch (e) { return []; }
        };

        // 4. Trả dữ liệu về
        const responseData = {
            id: industry.id,
            level: industry.level, // [QUAN TRỌNG]: Trả về level cho Frontend check khóa
            hero: {
                title: industry.name,
                subtitle: industry.description,
                image: industry.heroImage || ''
            },
            painpoints: metaRows.length > 0 ? parseJSON(metaRows[0].pain_points) : [],
            advantages: metaRows.length > 0 ? parseJSON(metaRows[0].advantages) : [],
            solutions: solRows.map(sol => ({
                id: `sol-${sol.id}`,
                tabLabel: sol.tab_label,
                title: sol.title,
                desc: sol.description,
                bgImage: sol.bg_image,
                features: parseJSON(sol.features),
                details: {
                    drone: parseJSON(sol.drone_info) || {},
                    payload: parseJSON(sol.payload_info) || [],
                    workflow: parseJSON(sol.workflow_info) || []
                }
            }))
        };

        res.json({ success: true, data: responseData });

    } catch (error) {
        console.error("Lỗi API GET Application:", error);
        res.status(500).json({ success: false, message: "Lỗi Server" });
    }
});

// =========================================================
// 2. API CẬP NHẬT CHI TIẾT (PUT)
// =========================================================
router.put('/update/:industryId', async (req, res) => {
    try {
        const { industryId } = req.params;
        const { hero, painpoints, advantages, solutions } = req.body;

        console.log("Đang cập nhật chi tiết cho ID:", industryId);

        // A. Cập nhật thông tin cơ bản
        if (hero) {
            await sequelize.query(
                `UPDATE Industries SET name = ?, description = ?, heroImage = ? WHERE id = ?`,
                {
                    replacements: [hero.title, hero.subtitle, hero.image, industryId],
                    type: QueryTypes.UPDATE
                }
            );
        }

        const painJson = JSON.stringify(painpoints || []);
        const advJson = JSON.stringify(advantages || []);

        // B. Cập nhật bảng Meta
        const metaCheck = await sequelize.query(
            'SELECT id FROM application_metas WHERE industry_id = ?', 
            { replacements: [industryId], type: QueryTypes.SELECT }
        );
        
        if (metaCheck.length > 0) {
            await sequelize.query(
                `UPDATE application_metas SET pain_points = ?, advantages = ? WHERE industry_id = ?`,
                { replacements: [painJson, advJson, industryId], type: QueryTypes.UPDATE }
            );
        } else {
            await sequelize.query(
                `INSERT INTO application_metas (industry_id, pain_points, advantages) VALUES (?, ?, ?)`,
                { replacements: [industryId, painJson, advJson], type: QueryTypes.INSERT }
            );
        }

        // C. Cập nhật bảng Solutions (Xóa cũ -> Thêm mới)
        await sequelize.query(
            'DELETE FROM application_solutions WHERE industry_id = ?', 
            { replacements: [industryId], type: QueryTypes.DELETE }
        );

        if (solutions && solutions.length > 0) {
            for (let i = 0; i < solutions.length; i++) {
                const sol = solutions[i];
                const droneInfo = JSON.stringify(sol.details?.drone || {});
                const payloadInfo = JSON.stringify(sol.details?.payload || []);
                const workflowInfo = JSON.stringify(sol.details?.workflow || []);
                const featuresInfo = JSON.stringify(sol.features || []);

                await sequelize.query(
                    `INSERT INTO application_solutions 
                    (industry_id, tab_label, title, description, bg_image, features, drone_info, payload_info, workflow_info, display_order) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    {
                        replacements: [
                            industryId,
                            sol.tabLabel || sol.title,
                            sol.title,
                            sol.desc,
                            sol.bgImage,
                            featuresInfo,
                            droneInfo,
                            payloadInfo,
                            workflowInfo,
                            i
                        ],
                        type: QueryTypes.INSERT
                    }
                );
            }
        }

        res.json({ success: true, message: "Cập nhật thành công!" });

    } catch (error) {
        console.error("Lỗi API PUT Application:", error);
        res.status(500).json({ success: false, message: "Lỗi Server: " + error.message });
    }
});

module.exports = router;