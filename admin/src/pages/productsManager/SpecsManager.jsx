import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaArrowLeft,
  FaSave,
  FaPlus,
  FaEdit,
  FaTrash,
  FaTimes,
  FaChevronDown,
  FaChevronRight,
  FaLayerGroup,
  FaListUl,
  FaGripVertical,
  FaFlag,
  FaGlobe,
  FaEye,
  FaEyeSlash,
  FaExchangeAlt,
  FaClipboardList,
  FaFileImport,
  FaFileExport,
  FaDownload,
  FaUpload,
  FaCheckCircle,
  FaExclamationTriangle,
  FaLanguage,
  FaCheckSquare,
  FaRegSquare,
} from "react-icons/fa";
import "./SpecsManager.css";

const API_URL = import.meta.env.VITE_API_URL;

// ─── COMPONENT CHÍNH ────────────────────────────────────────
export default function SpecsManager() {
  const { productId } = useParams();
  const navigate = useNavigate();

  // Data
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [productName, setProductName] = useState('');

  // UI State
  const [expandedGroups, setExpandedGroups] = useState({});
  const [editingGroupId, setEditingGroupId] = useState(null);
  const [editingItemId, setEditingItemId] = useState(null);
  const [addingItemToGroup, setAddingItemToGroup] = useState(null);
  const [showAddGroup, setShowAddGroup] = useState(false);

  // Distinct group names (for dropdown)
  const [distinctGroups, setDistinctGroups] = useState([]);
  // Distinct item types (for dropdown)
  const [distinctItemTypes, setDistinctItemTypes] = useState([]);
  // Search states
  const [searchGroupType, setSearchGroupType] = useState("");
  const [searchItemType, setSearchItemType] = useState("");

  // Form State - Group
  const [groupForm, setGroupForm] = useState({
    group_type_id: null,
    sort_order: 0,
  });

  // Form State - Item
  const [itemForm, setItemForm] = useState({
    spec_item_type_id: null,
    spec_value_vi: "",
    spec_value_en: "",
    sort_order: 0,
  });

  // Drag & Drop State
  const [draggedItemId, setDraggedItemId] = useState(null);
  const [dragOverItemId, setDragOverItemId] = useState(null);
  const [draggedGroupId, setDraggedGroupId] = useState(null);
  const [dragOverGroupId, setDragOverGroupId] = useState(null);

  // Import/Export State
  const [showImportModal, setShowImportModal] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [importSheets, setImportSheets] = useState([]);
  const [selectedSheet, setSelectedSheet] = useState('');
  const [autoTranslateImport, setAutoTranslateImport] = useState(true);

  // Translation State
  const [translatingField, setTranslatingField] = useState(null);

  // Multi-select State
  const [selectMode, setSelectMode] = useState(false);
  const [selectedGroups, setSelectedGroups] = useState(new Set());
  const [selectedItems, setSelectedItems] = useState(new Set());
  const [bulkDeleting, setBulkDeleting] = useState(false);

  // ─── TRANSLATION HANDLER ──────────────────────────────────
  const handleTranslate = async (text, from, to, targetField) => {
    if (!text || !text.trim()) {
      toast.warning('Không có nội dung để dịch');
      return;
    }
    setTranslatingField(targetField);
    try {
      const res = await fetch(`${API_URL}/api/specs/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, from, to }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      
      if (targetField === 'spec_value_vi') {
        setItemForm(prev => ({ ...prev, spec_value_vi: data.translated }));
      } else if (targetField === 'spec_value_en') {
        setItemForm(prev => ({ ...prev, spec_value_en: data.translated }));
      }
      toast.success('Dịch thành công!');
    } catch (err) {
      console.error('Translation error:', err);
      toast.error(err.message || 'Lỗi khi dịch');
    } finally {
      setTranslatingField(null);
    }
  };

  // ─── FETCH DATA ─────────────────────────────────────────────
  const fetchSpecs = useCallback(async () => {
    if (!productId) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/specs/products/${productId}`);
      const data = await res.json();
      
      // Ensure data is an array
      const groupsArray = Array.isArray(data) ? data : [];
      setGroups(groupsArray);
      
      // Preserve user's expanded/collapsed preferences
      // Only auto-collapse groups that are NEW (not in the current expandedGroups state)
      setExpandedGroups((prevExpanded) => {
        const newExpanded = { ...prevExpanded };
        groupsArray.forEach((g) => {
          // If group didn't exist before, keep it collapsed (false)
          if (!(g.group_id in prevExpanded)) {
            newExpanded[g.group_id] = false;
          }
        });
        return newExpanded;
      });
    } catch (err) {
      console.error("Lỗi tải specs:", err);
      toast.error("Không thể tải thông số kỹ thuật");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchSpecs();
  }, [fetchSpecs]);

  // Fetch distinct group names for combobox
  useEffect(() => {
    const fetchDistinctGroups = async () => {
      try {
        const res = await fetch(`${API_URL}/api/specs/groups/distinct`);
        const data = await res.json();
        const sortedData = (Array.isArray(data) ? data : []).sort((a, b) => a.group_type_id - b.group_type_id);
        setDistinctGroups(sortedData);
      } catch (err) {
        console.error("Lỗi tải tên nhóm:", err);
      }
    };
    fetchDistinctGroups();
  }, []);

  // Fetch distinct item types for combobox
  useEffect(() => {
    const fetchDistinctItemTypes = async () => {
      try {
        const res = await fetch(`${API_URL}/api/specs/items/types/distinct`);
        const data = await res.json();
        const sortedData = (Array.isArray(data) ? data : []).sort((a, b) => a.spec_item_type_id - b.spec_item_type_id);
        setDistinctItemTypes(sortedData);
      } catch (err) {
        console.error("Lỗi tải loại thông số:", err);
      }
    };
    fetchDistinctItemTypes();
  }, []);

  // Fetch product name
  useEffect(() => {
    if (!productId) return;
    const fetchProductName = async () => {
      try {
        const res = await fetch(`${API_URL}/api/products/items/${productId}`);
        if (res.ok) {
          const data = await res.json();
          setProductName(data.name || `Sản phẩm #${productId}`);
        }
      } catch (err) {
        console.error("Lỗi tải tên sản phẩm:", err);
        setProductName(`Sản phẩm #${productId}`);
      }
    };
    fetchProductName();
  }, [productId]);

  // ─── FILTER HELPERS ────────────────────────────────────────
  const filteredGroupTypes = distinctGroups.filter((g) => {
    const search = searchGroupType.toLowerCase();
    return (
      (g.group_title_vi && g.group_title_vi.toLowerCase().includes(search)) ||
      (g.group_title_en && g.group_title_en.toLowerCase().includes(search))
    );
  });

  const filteredItemTypes = distinctItemTypes.filter((it) => {
    const search = searchItemType.toLowerCase();
    return (
      (it.spec_title_vi && it.spec_title_vi.toLowerCase().includes(search)) ||
      (it.spec_title_en && it.spec_title_en.toLowerCase().includes(search))
    );
  });

  // ─── GROUP ACTIONS ──────────────────────────────────────────
  const toggleGroup = (groupId) => {
    setExpandedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const resetGroupForm = () => {
    setGroupForm({ group_type_id: null, sort_order: 0 });
    setEditingGroupId(null);
    setShowAddGroup(false);
    setSearchGroupType("");
  };

  const handleEditGroup = (group) => {
    setEditingGroupId(group.group_id);
    setGroupForm({
      group_type_id: group.group_type_id || null,
      sort_order: group.sort_order || 0,
    });
    // Set search text to show current selection
    const groupType = distinctGroups.find(g => g.group_type_id === group.group_type_id);
    if (groupType) {
      setSearchGroupType(`${groupType.group_title_vi} ${groupType.group_title_en ? '(' + groupType.group_title_en + ')' : ''}`);
    } else {
      setSearchGroupType("");
    }
    setShowAddGroup(true);
    setAddingItemToGroup(null);
    setEditingItemId(null);
    // Scroll to form
    document
      .querySelector(".spec-panel-form")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSaveGroup = async (e) => {
    e.preventDefault();
    if (!groupForm.group_type_id) {
      toast.warning("Vui lòng chọn loại nhóm!");
      return;
    }

    try {
      const payload = {
        product_id: parseInt(productId),
        group_type_id: groupForm.group_type_id,
        // When creating new group, set sort_order = number of existing groups (will appear at end)
        // When editing, use the sort_order input or current value
        sort_order: editingGroupId 
          ? (parseInt(groupForm.sort_order) || 0)
          : (parseInt(groupForm.sort_order) || groups.length),
      };

      let res;
      if (editingGroupId) {
        res = await fetch(`${API_URL}/api/specs/groups/${editingGroupId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`${API_URL}/api/specs/groups`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) throw new Error("Lưu thất bại");

      toast.success(editingGroupId ? "Cập nhật nhóm thành công!" : "Thêm nhóm thành công!");
      resetGroupForm();
      fetchSpecs();
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi lưu nhóm thông số");
    }
  };

  const handleDeleteGroup = async (groupId) => {
    if (!window.confirm("Xóa nhóm này sẽ xóa toàn bộ thông số bên trong. Bạn có chắc chắn?")) return;

    try {
      const res = await fetch(`${API_URL}/api/specs/groups/${groupId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Xóa thất bại");
      toast.success("Đã xóa nhóm thông số!");
      fetchSpecs();
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi xóa nhóm");
    }
  };

  // ─── ITEM ACTIONS ──────────────────────────────────────────
  const resetItemForm = () => {
    setItemForm({
      spec_item_type_id: null,
      spec_value_vi: "",
      spec_value_en: "",
      sort_order: 0,
    });
    setEditingItemId(null);
    setAddingItemToGroup(null);
    setSearchItemType("");
  };

  const handleAddItemClick = (groupId) => {
    resetItemForm();
    setAddingItemToGroup(groupId);
    setEditingItemId(null);
    setShowAddGroup(false);
    setEditingGroupId(null);
    // Ensure the group is expanded
    setExpandedGroups((prev) => ({ ...prev, [groupId]: true }));
  };

  const handleEditItem = (item) => {
    setEditingItemId(item.spec_id);
    setAddingItemToGroup(item.group_id);
    setItemForm({
      spec_item_type_id: item.spec_item_type_id || null,
      spec_value_vi: item.spec_value_vi || "",
      spec_value_en: item.spec_value_en || "",
      sort_order: item.sort_order || 0,
    });
    // Set search text to show current selection
    const itemType = distinctItemTypes.find(it => it.spec_item_type_id === item.spec_item_type_id);
    if (itemType) {
      setSearchItemType(`${itemType.spec_title_vi} ${itemType.spec_title_en ? '(' + itemType.spec_title_en + ')' : ''}`);
    } else {
      setSearchItemType("");
    }
    setShowAddGroup(false);
    setEditingGroupId(null);
  };

  const handleSaveItem = async (groupId) => {
    if (!itemForm.spec_item_type_id) {
      toast.warning("Vui lòng chọn loại thông số!");
      return;
    }

    try {
      // Get current items in the group to calculate sort_order for new items
      const group = groups.find((g) => g.group_id === groupId);
      const itemCount = (group?.items || []).length;

      const payload = {
        group_id: groupId,
        spec_item_type_id: itemForm.spec_item_type_id,
        spec_value_vi: itemForm.spec_value_vi.trim() || null,
        spec_value_en: itemForm.spec_value_en.trim() || null,
        // When creating new item, set sort_order = 0 (will be sorted by spec_id / insertion order)
        // When editing, use the sort_order input or current value
        sort_order: editingItemId 
          ? (parseInt(itemForm.sort_order) || 0)
          : (parseInt(itemForm.sort_order) || 0),
      };

      let res;
      if (editingItemId) {
        res = await fetch(`${API_URL}/api/specs/items/${editingItemId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`${API_URL}/api/specs/items`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) throw new Error("Lưu thất bại");

      toast.success(editingItemId ? "Cập nhật thông số thành công!" : "Thêm thông số thành công!");
      resetItemForm();
      fetchSpecs();
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi lưu thông số");
    }
  };

  const handleDeleteItem = async (specId) => {
    if (!window.confirm("Xóa thông số này?")) return;

    try {
      const res = await fetch(`${API_URL}/api/specs/items/${specId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Xóa thất bại");
      toast.success("Đã xóa thông số!");
      fetchSpecs();
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi xóa thông số");
    }
  };

  // ─── MULTI-SELECT HANDLERS ─────────────────────────────────
  const toggleSelectMode = () => {
    if (selectMode) {
      // Exiting select mode — clear selections
      setSelectedGroups(new Set());
      setSelectedItems(new Set());
    }
    setSelectMode(!selectMode);
  };

  const toggleSelectGroup = (groupId) => {
    setSelectedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
        // Also deselect all items in this group
        const group = groups.find((g) => g.group_id === groupId);
        if (group?.items) {
          setSelectedItems((prevItems) => {
            const nextItems = new Set(prevItems);
            group.items.forEach((item) => nextItems.delete(item.spec_id));
            return nextItems;
          });
        }
      } else {
        next.add(groupId);
        // Also select all items in this group
        const group = groups.find((g) => g.group_id === groupId);
        if (group?.items) {
          setSelectedItems((prevItems) => {
            const nextItems = new Set(prevItems);
            group.items.forEach((item) => nextItems.add(item.spec_id));
            return nextItems;
          });
        }
      }
      return next;
    });
  };

  const toggleSelectItem = (specId, groupId) => {
    setSelectedItems((prev) => {
      const next = new Set(prev);
      if (next.has(specId)) {
        next.delete(specId);
      } else {
        next.add(specId);
      }
      return next;
    });
  };

  const selectAllGroups = () => {
    const allGroupIds = groups.map((g) => g.group_id);
    const allItemIds = groups.flatMap((g) => (g.items || []).map((i) => i.spec_id));
    setSelectedGroups(new Set(allGroupIds));
    setSelectedItems(new Set(allItemIds));
  };

  const deselectAll = () => {
    setSelectedGroups(new Set());
    setSelectedItems(new Set());
  };

  const totalSelected = selectedGroups.size + selectedItems.size;

  const handleBulkDelete = async () => {
    // Tính items bị xóa = items chọn riêng + items thuộc nhóm bị xóa
    const groupItemCount = groups
      .filter((g) => selectedGroups.has(g.group_id))
      .reduce((sum, g) => sum + (g.items?.length || 0), 0);
    const standaloneItemCount = [...selectedItems].filter((id) => {
      // Exclude items that are already in a selected group
      for (const g of groups) {
        if (selectedGroups.has(g.group_id) && g.items?.some((i) => i.spec_id === id)) {
          return false;
        }
      }
      return true;
    }).length;

    const msg = [];
    if (selectedGroups.size > 0) msg.push(`${selectedGroups.size} nhóm (${groupItemCount} thông số bên trong)`);
    if (standaloneItemCount > 0) msg.push(`${standaloneItemCount} thông số`);

    if (!window.confirm(`Xóa ${msg.join(' và ')}?\nHành động này không thể hoàn tác!`)) return;

    setBulkDeleting(true);
    try {
      // 1. Delete standalone items first (not in selected groups)
      const standaloneItemIds = [...selectedItems].filter((id) => {
        for (const g of groups) {
          if (selectedGroups.has(g.group_id) && g.items?.some((i) => i.spec_id === id)) {
            return false;
          }
        }
        return true;
      });

      if (standaloneItemIds.length > 0) {
        const res = await fetch(`${API_URL}/api/specs/items/bulk-delete`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ spec_ids: standaloneItemIds }),
        });
        if (!res.ok) throw new Error("Xóa thông số thất bại");
      }

      // 2. Delete groups (will cascade delete items inside)
      if (selectedGroups.size > 0) {
        const res = await fetch(`${API_URL}/api/specs/groups/bulk-delete`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ group_ids: [...selectedGroups] }),
        });
        if (!res.ok) throw new Error("Xóa nhóm thất bại");
      }

      toast.success("Đã xóa thành công!");
      setSelectedGroups(new Set());
      setSelectedItems(new Set());
      setSelectMode(false);
      fetchSpecs();
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi xóa hàng loạt");
    } finally {
      setBulkDeleting(false);
    }
  };

  // ─── DRAG & DROP HANDLERS ──────────────────────────────────
  // Handle items dragging within a group
  const handleItemDragStart = (e, specId) => {
    setDraggedItemId(specId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleItemDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleItemDragEnter = (specId) => {
    setDragOverItemId(specId);
  };

  const handleItemDrop = async (e, groupId, targetSpecId) => {
    e.preventDefault();
    
    if (!draggedItemId || draggedItemId === targetSpecId) {
      setDraggedItemId(null);
      setDragOverItemId(null);
      return;
    }

    try {
      // Find the group
      const group = groups.find((g) => g.group_id === groupId);
      if (!group || !group.items) return;

      // Get items in current order (by spec_id)
      const items = [...group.items].sort((a, b) => a.spec_id - b.spec_id);
      
      // Find dragged and target items
      const draggedItem = items.find((i) => i.spec_id === draggedItemId);
      const targetItem = items.find((i) => i.spec_id === targetSpecId);
      if (!draggedItem || !targetItem) return;

      // Create new order: remove dragged item, then insert after target
      const newOrder = items.filter((i) => i.spec_id !== draggedItemId);
      const targetIndex = newOrder.findIndex((i) => i.spec_id === targetSpecId);
      
      // Insert after target (targetIndex + 1)
      newOrder.splice(targetIndex + 1, 0, draggedItem);

      // Update sort_order for all items
      const itemsToUpdate = newOrder.map((item, index) => ({
        spec_id: item.spec_id,
        sort_order: index,
      }));

      // Call API to update all items
      const res = await fetch(`${API_URL}/api/specs/items/batch-update-order`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: itemsToUpdate }),
      });

      if (!res.ok) throw new Error("Cập nhật thất bại");
      toast.success("Đã cập nhật thứ tự!");
      fetchSpecs(); // Reload to ensure correct order
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi cập nhật thứ tự");
      fetchSpecs(); // Reload data
    } finally {
      setDraggedItemId(null);
      setDragOverItemId(null);
    }
  };

  const handleItemDragEnd = () => {
    setDraggedItemId(null);
    setDragOverItemId(null);
  };

  // Handle groups dragging
  const handleGroupDragStart = (e, groupId) => {
    setDraggedGroupId(groupId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleGroupDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleGroupDragEnter = (groupId) => {
    setDragOverGroupId(groupId);
  };

  const handleGroupDrop = async (e, targetGroupId) => {
    e.preventDefault();

    if (!draggedGroupId || draggedGroupId === targetGroupId) {
      setDraggedGroupId(null);
      setDragOverGroupId(null);
      return;
    }

    try {
      // Get all sorted groups
      const sortedGroups = [...groups].sort((a, b) => a.sort_order - b.sort_order);
      
      // Find dragged and target groups
      const draggedGroup = sortedGroups.find((g) => g.group_id === draggedGroupId);
      const targetGroup = sortedGroups.find((g) => g.group_id === targetGroupId);

      if (!draggedGroup || !targetGroup) return;

      // Create new order: remove dragged group, then insert after target
      const newOrder = sortedGroups.filter((g) => g.group_id !== draggedGroupId);
      const targetIndex = newOrder.findIndex((g) => g.group_id === targetGroupId);
      
      // Insert after target (targetIndex + 1)
      newOrder.splice(targetIndex + 1, 0, draggedGroup);

      // Update all groups with new sort_order
      await Promise.all(
        newOrder.map((group, index) =>
          fetch(`${API_URL}/api/specs/groups/${group.group_id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sort_order: index }),
          })
        )
      );

      toast.success("Đã cập nhật vị trí nhóm!");
      fetchSpecs(); // Reload to ensure correct order
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi cập nhật vị trí nhóm");
      fetchSpecs(); // Reload data
    } finally {
      setDraggedGroupId(null);
      setDragOverGroupId(null);
    }
  };

  const handleGroupDragEnd = () => {
    setDraggedGroupId(null);
    setDragOverGroupId(null);
  };

  // Toggle visibility for groups (per-product)
  const handleToggleGroupVisibility = async (groupId, field) => {
    const group = groups.find((g) => g.group_id === groupId);
    if (!group) return;

    const newValue = group[field] === false ? true : false;

    try {
      const res = await fetch(`${API_URL}/api/specs/groups/${groupId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: newValue }),
      });

      if (!res.ok) throw new Error("Lỗi cập nhật");

      // Update local state
      setGroups((prev) =>
        prev.map((g) =>
          g.group_id === groupId ? { ...g, [field]: newValue } : g
        )
      );
      toast.success("Cập nhật thành công!");
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi cập nhật");
    }
  };

  // Toggle visibility for items (per-product)
  const handleToggleItemVisibility = async (specId, field) => {
    // Find item in groups
    let item = null;
    for (const group of groups) {
      const found = group.items?.find((i) => i.spec_id === specId);
      if (found) {
        item = found;
        break;
      }
    }
    if (!item) return;

    const newValue = item[field] === false ? true : false;

    try {
      const res = await fetch(`${API_URL}/api/specs/items/${specId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: newValue }),
      });

      if (!res.ok) throw new Error("Lỗi cập nhật");

      // Update local state
      setGroups((prev) =>
        prev.map((g) => ({
          ...g,
          items: g.items?.map((i) =>
            i.spec_id === specId ? { ...i, [field]: newValue } : i
          ),
        }))
      );
      toast.success("Cập nhật thành công!");
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi cập nhật");
    }
  };

  // ─── HELPERS ───────────────────────────────────────────────
  const totalSpecs = Array.isArray(groups) ? groups.reduce((sum, g) => sum + (g.items?.length || 0), 0) : 0;

  // ─── IMPORT/EXPORT HANDLERS ───────────────────────────────
  const handleDownloadTemplate = () => {
    window.open(`${API_URL}/api/specs/template`, '_blank');
  };

  const handleExportSpecs = () => {
    window.open(`${API_URL}/api/specs/export/${productId}`, '_blank');
  };

  const handleImportFile = async () => {
    if (!importFile) {
      toast.warning("Vui lòng chọn file!");
      return;
    }

    setImporting(true);
    setImportResult(null);

    try {
      const formData = new FormData();
      formData.append('file', importFile);
      if (autoTranslateImport) {
        formData.append('auto_translate', 'true');
      }

      let url = `${API_URL}/api/specs/import/${productId}`;
      const params = new URLSearchParams();
      if (selectedSheet) params.append('sheet', selectedSheet);
      if (autoTranslateImport) params.append('auto_translate', 'true');
      if (params.toString()) url += `?${params.toString()}`;

      const res = await fetch(url, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Import thất bại');
      }

      setImportResult(data);
      toast.success(data.message);
      fetchSpecs(); // Reload specs
    } catch (err) {
      console.error('Import error:', err);
      toast.error(err.message || 'Lỗi khi import');
      setImportResult({ success: 0, total: 0, errors: [{ message: err.message }] });
    } finally {
      setImporting(false);
    }
  };

  const resetImportModal = () => {
    setShowImportModal(false);
    setImportFile(null);
    setImportResult(null);
    setImportSheets([]);
    setSelectedSheet('');
  };

  // Read sheet names from Excel file when file is selected
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    setImportFile(file);
    setImportResult(null);
    setImportSheets([]);
    setSelectedSheet('');

    if (file && !file.name.toLowerCase().endsWith('.csv')) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        const res = await fetch(`${API_URL}/api/specs/sheets`, {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        if (data.sheets && data.sheets.length > 0) {
          setImportSheets(data.sheets);
          if (data.sheets.length === 1) {
            setSelectedSheet(data.sheets[0]);
          }
        }
      } catch (err) {
        console.log('Could not read sheets:', err);
      }
    }
  };

  // ─── RENDER ────────────────────────────────────────────────
  return (
    <div className="spec-container">
      {/* ═══ CỘT TRÁI: FORM PANEL ═══ */}
      <div className="spec-panel-form">
        {/* Header */}
        <div className="spec-form-header">
          <button className="spec-back-btn" onClick={() => navigate(-1)}>
            <FaArrowLeft />
          </button>
          <div>
            <h3 className="spec-form-title">Thông Số Kỹ Thuật</h3>
            <span className="spec-form-subtitle">{productName || `Sản phẩm #${productId}`}</span>
          </div>
        </div>

        {/* Stats */}
        <div className="spec-stats">
          <div className="spec-stat-item">
            <FaLayerGroup />
            <span>{groups.length} nhóm</span>
          </div>
          <div className="spec-stat-item">
            <FaListUl />
            <span>{totalSpecs} thông số</span>
          </div>
        </div>

        {/* Import/Export Buttons */}
        <div className="spec-import-export-btns">
          <button
            className="spec-btn-import"
            onClick={() => setShowImportModal(true)}
            title="Import từ Excel/CSV"
          >
            <FaFileImport /> Import Excel
          </button>
          <button
            className="spec-btn-export"
            onClick={handleExportSpecs}
            title="Export ra Excel"
            disabled={groups.length === 0}
          >
            <FaFileExport /> Export
          </button>
          <button
            className={`spec-btn-select-mode ${selectMode ? 'active' : ''}`}
            onClick={toggleSelectMode}
            title={selectMode ? 'Thoát chế độ chọn' : 'Chọn nhiều để xóa'}
            disabled={groups.length === 0}
          >
            {selectMode ? <><FaTimes /> Hủy</> : <><FaCheckSquare /> Chọn xóa</>}
          </button>
        </div>

        {/* Bulk Delete Bar */}
        {selectMode && (
          <div className="spec-bulk-bar">
            <div className="spec-bulk-info">
              <span>Đã chọn: <strong>{selectedGroups.size}</strong> nhóm, <strong>{selectedItems.size}</strong> thông số</span>
            </div>
            <div className="spec-bulk-actions">
              <button className="spec-btn-select-all" onClick={selectAllGroups}>
                Chọn tất cả
              </button>
              <button className="spec-btn-deselect" onClick={deselectAll} disabled={totalSelected === 0}>
                Bỏ chọn
              </button>
              <button
                className="spec-btn-bulk-delete"
                onClick={handleBulkDelete}
                disabled={totalSelected === 0 || bulkDeleting}
              >
                <FaTrash /> {bulkDeleting ? 'Đang xóa...' : `Xóa (${totalSelected})`}
              </button>
            </div>
          </div>
        )}

        {/* Add Group Button */}
        {!showAddGroup && (
          <button
            className="spec-btn-add-group"
            onClick={() => {
              resetGroupForm();
              setShowAddGroup(true);
              setAddingItemToGroup(null);
              setEditingItemId(null);
            }}
          >
            <FaPlus /> Thêm Nhóm Thông Số
          </button>
        )}

        {/* Group Form */}
        {showAddGroup && (
          <form className="spec-form-card" onSubmit={handleSaveGroup}>
            <div className="spec-form-card-header">
              <span>{editingGroupId ? "SỬA NHÓM" : "THÊM NHÓM MỚI"}</span>
              <button
                type="button"
                className="spec-btn-close"
                onClick={resetGroupForm}
              >
                <FaTimes />
              </button>
            </div>

            <div className="spec-bilingual-group">
              <div className="spec-input-row">
                <label>
                  <FaLayerGroup className="lang-icon vi" /> Loại Nhóm
                  <span className="required">*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    list="group-types-list"
                    value={searchGroupType}
                    onChange={(e) => {
                      const newValue = e.target.value;
                      setSearchGroupType(newValue);
                      
                      // Auto-detect and set group_type_id when user selects from datalist or exact match
                      const matched = distinctGroups.find(
                        (g) => {
                          const fullName = `${g.group_title_vi || ''} ${g.group_title_en ? '(' + g.group_title_en + ')' : ''}`.trim();
                          return fullName.toLowerCase() === newValue.toLowerCase() ||
                                 g.group_title_vi?.toLowerCase() === newValue.toLowerCase() ||
                                 g.group_title_en?.toLowerCase() === newValue.toLowerCase();
                        }
                      );
                      
                      if (matched) {
                        setGroupForm({ ...groupForm, group_type_id: matched.group_type_id });
                      }
                    }}
                    onBlur={() => {
                      const selected = distinctGroups.find(
                        (g) =>
                          g.group_title_vi?.toLowerCase() === searchGroupType.toLowerCase() ||
                          g.group_title_en?.toLowerCase() === searchGroupType.toLowerCase()
                      );
                      if (selected) {
                        setGroupForm({ ...groupForm, group_type_id: selected.group_type_id });
                        setSearchGroupType(`${selected.group_title_vi || ''} ${selected.group_title_en ? '(' + selected.group_title_en + ')' : ''}`.trim());
                      } else if (searchGroupType && groupForm.group_type_id) {
                        const current = distinctGroups.find(g => g.group_type_id === groupForm.group_type_id);
                        if (current) {
                          setSearchGroupType(`${current.group_title_vi || ''} ${current.group_title_en ? '(' + current.group_title_en + ')' : ''}`.trim());
                        }
                      }
                    }}
                    placeholder="-- Chọn Loại Nhóm --"
                    className="spec-select-group-type"
                    autoComplete="off"
                  />
                  <datalist id="group-types-list">
                    {filteredGroupTypes.map((g) => (
                      <option
                        key={g.group_type_id}
                        value={`${g.group_title_vi || ''} ${g.group_title_en ? '(' + g.group_title_en + ')' : ''}`.trim()}
                      />
                    ))}
                  </datalist>
                </div>
              </div>
            </div>

            <div className="spec-input-row">
              <label>Thứ tự</label>
              <input
                type="number"
                value={groupForm.sort_order}
                onChange={(e) =>
                  setGroupForm({ ...groupForm, sort_order: e.target.value })
                }
                min="0"
                style={{ width: "100px" }}
              />
            </div>

            <button type="submit" className="spec-btn-save">
              <FaSave /> {editingGroupId ? "Cập Nhật Nhóm" : "Lưu Nhóm"}
            </button>
          </form>
        )}

        {/* Item Form */}
        {addingItemToGroup && (
          <div className="spec-form-card">
            <div className="spec-form-card-header">
              <span>{editingItemId ? "SỬA THÔNG SỐ" : "THÊM THÔNG SỐ"}</span>
              <button
                type="button"
                className="spec-btn-close"
                onClick={resetItemForm}
              >
                <FaTimes />
              </button>
            </div>

            <div className="spec-form-card-content">
            <div className="spec-bilingual-group">
              <p className="spec-section-label">Loại Thông Số</p>
              <div className="spec-input-row">
                <label>
                  <FaListUl className="lang-icon vi" /> Chọn Loại
                  <span className="required">*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    list={`item-types-list-${addingItemToGroup}`}
                    value={searchItemType}
                    onChange={(e) => {
                      const newValue = e.target.value;
                      setSearchItemType(newValue);
                      
                      // Auto-detect and set spec_item_type_id when user selects from datalist or exact match
                      const currentGroup = groups.find(
                        (g) => g.group_id === addingItemToGroup
                      );
                      const groupTypeId = currentGroup?.group_type_id;
                      const groupType = distinctGroups.find(
                        (dg) => dg.group_type_id === groupTypeId
                      );
                      const configuredItemTypes = groupType?.item_types || [];
                      const itemsToShow =
                        configuredItemTypes.length > 0
                          ? configuredItemTypes
                          : distinctItemTypes;
                      
                      // Find exact match or first matching item
                      const matched = itemsToShow.find(
                        (it) => {
                          const fullName = `${it.spec_title_vi || ''} ${it.spec_title_en ? '(' + it.spec_title_en + ')' : ''}`.trim();
                          return fullName.toLowerCase() === newValue.toLowerCase() ||
                                 it.spec_title_vi?.toLowerCase() === newValue.toLowerCase() ||
                                 it.spec_title_en?.toLowerCase() === newValue.toLowerCase();
                        }
                      );
                      
                      if (matched) {
                        setItemForm({ ...itemForm, spec_item_type_id: matched.spec_item_type_id });
                      }
                    }}
                    onBlur={() => {
                      const currentGroup = groups.find(
                        (g) => g.group_id === addingItemToGroup
                      );
                      const groupTypeId = currentGroup?.group_type_id;
                      const groupType = distinctGroups.find(
                        (dg) => dg.group_type_id === groupTypeId
                      );
                      const configuredItemTypes = groupType?.item_types || [];
                      const itemsToShow =
                        configuredItemTypes.length > 0
                          ? configuredItemTypes
                          : distinctItemTypes;

                      const selected = itemsToShow.find(
                        (it) =>
                          it.spec_title_vi?.toLowerCase() === searchItemType.toLowerCase() ||
                          it.spec_title_en?.toLowerCase() === searchItemType.toLowerCase()
                      );
                      if (selected) {
                        setItemForm({ ...itemForm, spec_item_type_id: selected.spec_item_type_id });
                        setSearchItemType(`${selected.spec_title_vi || ''} ${selected.spec_title_en ? '(' + selected.spec_title_en + ')' : ''}`.trim());
                      } else if (searchItemType && itemForm.spec_item_type_id) {
                        const current = itemsToShow.find(it => it.spec_item_type_id === itemForm.spec_item_type_id);
                        if (current) {
                          setSearchItemType(`${current.spec_title_vi || ''} ${current.spec_title_en ? '(' + current.spec_title_en + ')' : ''}`.trim());
                        }
                      }
                    }}
                    placeholder="-- Chọn Loại Thông Số --"
                    className="spec-select-item-type"
                    autoComplete="off"
                  />
                  <datalist id={`item-types-list-${addingItemToGroup}`}>
                    {(() => {
                      // Lọc item types theo group type nếu có cấu hình
                      const currentGroup = groups.find(
                        (g) => g.group_id === addingItemToGroup
                      );
                      const groupTypeId = currentGroup?.group_type_id;
                      const groupType = distinctGroups.find(
                        (dg) => dg.group_type_id === groupTypeId
                      );
                      const configuredItemTypes = groupType?.item_types || [];
                      const itemsToShow =
                        configuredItemTypes.length > 0
                          ? configuredItemTypes
                          : filteredItemTypes;
                      return itemsToShow.map((it) => (
                        <option
                          key={it.spec_item_type_id}
                          value={`${it.spec_title_vi || ''} ${it.spec_title_en ? '(' + it.spec_title_en + ')' : ''}`.trim()}
                        />
                      ));
                    })()}
                  </datalist>
                </div>
              </div>
            </div>

            <div className="spec-bilingual-group">
              <p className="spec-section-label">Giá trị thông số</p>
              <p style={{ fontSize: '12px', color: '#999', marginBottom: '12px' }}>
                (Tùy chọn - để trống sẽ hiển thị "N/A")
              </p>
              <div className="spec-input-row">
                <label>
                  <FaFlag className="lang-icon vi" /> Giá trị (VI)
                </label>
                <div className="spec-textarea-with-translate">
                  <textarea
                    value={itemForm.spec_value_vi}
                    onChange={(e) =>
                      setItemForm({ ...itemForm, spec_value_vi: e.target.value })
                    }
                    placeholder="VD: Khoảng 249 g (để trống sẽ hiển thị N/A)"
                    rows={2}
                  />
                  <button
                    type="button"
                    className="spec-btn-translate"
                    title="Dịch từ tiếng Anh sang tiếng Việt"
                    disabled={!itemForm.spec_value_en || translatingField === 'spec_value_vi'}
                    onClick={() => handleTranslate(itemForm.spec_value_en, 'en', 'vi', 'spec_value_vi')}
                  >
                    {translatingField === 'spec_value_vi' ? (
                      <span className="spec-translate-spinner" />
                    ) : (
                      <><FaLanguage /> EN→VI</>
                    )}
                  </button>
                </div>
              </div>
              <div className="spec-input-row">
                <label>
                  <FaGlobe className="lang-icon en" /> Giá trị (EN)
                </label>
                <div className="spec-textarea-with-translate">
                  <textarea
                    value={itemForm.spec_value_en}
                    onChange={(e) =>
                      setItemForm({ ...itemForm, spec_value_en: e.target.value })
                    }
                    placeholder="VD: Approx. 249 g (để trống sẽ hiển thị N/A)"
                    rows={2}
                  />
                  <button
                    type="button"
                    className="spec-btn-translate"
                    title="Dịch từ tiếng Việt sang tiếng Anh"
                    disabled={!itemForm.spec_value_vi || translatingField === 'spec_value_en'}
                    onClick={() => handleTranslate(itemForm.spec_value_vi, 'vi', 'en', 'spec_value_en')}
                  >
                    {translatingField === 'spec_value_en' ? (
                      <span className="spec-translate-spinner" />
                    ) : (
                      <><FaLanguage /> VI→EN</>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="spec-input-row">
              <label>Thứ tự</label>
              <input
                type="number"
                value={itemForm.sort_order}
                onChange={(e) =>
                  setItemForm({ ...itemForm, sort_order: e.target.value })
                }
                min="0"
                style={{ width: "100px" }}
              />
            </div>

            </div>

            <button
              type="button"
              className="spec-btn-save"
              onClick={() => handleSaveItem(addingItemToGroup)}
            >
              <FaSave /> {editingItemId ? "Cập Nhật Thông Số" : "Lưu Thông Số"}
            </button>
          </div>
        )}
      </div>

      {/* ═══ CỘT PHẢI: DANH SÁCH ═══ */}
      <div className="spec-panel-list">
        {loading && (
          <div className="spec-loading">
            <div className="spec-spinner" />
            <span>Đang tải dữ liệu...</span>
          </div>
        )}

        {!loading && groups.length === 0 && (
          <div className="spec-empty">
            <FaLayerGroup size={48} />
            <h3>Chưa có nhóm thông số nào</h3>
            <p>Bấm "Thêm Nhóm Thông Số" ở cột trái để bắt đầu.</p>
          </div>
        )}

        {groups.map((group) => {
          const isExpanded = expandedGroups[group.group_id];
          const items = group.items || [];

          return (
            <div
              key={group.group_id}
              className={`spec-group-card ${draggedGroupId === group.group_id ? "dragging" : ""} ${dragOverGroupId === group.group_id ? "drag-over" : ""} ${selectMode && selectedGroups.has(group.group_id) ? "selected" : ""}`}
              draggable
              onDragStart={(e) => handleGroupDragStart(e, group.group_id)}
              onDragOver={handleGroupDragOver}
              onDragEnter={() => handleGroupDragEnter(group.group_id)}
              onDrop={(e) => handleGroupDrop(e, group.group_id)}
              onDragEnd={handleGroupDragEnd}
            >
              {/* Group Header */}
              <div
                className={`spec-group-header ${isExpanded ? "expanded" : ""}`}
                onClick={() => toggleGroup(group.group_id)}
              >
                <div className="spec-group-left">
                  {selectMode && (
                    <button
                      className="spec-checkbox-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSelectGroup(group.group_id);
                      }}
                      title="Chọn nhóm này"
                    >
                      {selectedGroups.has(group.group_id) ? (
                        <FaCheckSquare className="spec-checked" />
                      ) : (
                        <FaRegSquare />
                      )}
                    </button>
                  )}
                  {isExpanded ? <FaChevronDown /> : <FaChevronRight />}
                  <FaLayerGroup className="spec-group-icon" />
                  <div className="spec-group-titles">
                    <span className="spec-group-name">
                      {group.group_type?.group_title_vi || '(Không rõ)'}
                    </span>
                    {group.group_type?.group_title_en && (
                      <span className="spec-group-name-en">
                        {group.group_type.group_title_en}
                      </span>
                    )}
                  </div>
                  <span className="spec-group-count">{items.length}</span>
                </div>

                <div
                  className="spec-group-actions"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    className={`spec-btn-toggle ${group.show_on_comparison !== false ? "active" : ""}`}
                    onClick={() => handleToggleGroupVisibility(group.group_id, "show_on_comparison")}
                    title={group.show_on_comparison !== false ? "Hiển thị trang So sánh - Click để ẩn" : "Ẩn trang So sánh - Click để hiển thị"}
                  >
                    <FaExchangeAlt />
                  </button>
                  <button
                    className={`spec-btn-toggle ${group.show_on_specs !== false ? "active" : ""}`}
                    onClick={() => handleToggleGroupVisibility(group.group_id, "show_on_specs")}
                    title={group.show_on_specs !== false ? "Hiển thị trang Thông số - Click để ẩn" : "Ẩn trang Thông số - Click để hiển thị"}
                  >
                    <FaClipboardList />
                  </button>
                  <button
                    className="spec-btn-icon"
                    onClick={() => handleAddItemClick(group.group_id)}
                    title="Thêm thông số"
                  >
                    <FaPlus />
                  </button>
                  <button
                    className="spec-btn-icon"
                    onClick={() => handleEditGroup(group)}
                    title="Sửa nhóm"
                  >
                    <FaEdit />
                  </button>
                  <button
                    className="spec-btn-icon danger"
                    onClick={() => handleDeleteGroup(group.group_id)}
                    title="Xóa nhóm"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>

              {/* Group Body - Items */}
              {isExpanded && (
                <div className="spec-group-body">
                  {items.length === 0 && (
                    <div className="spec-items-empty">
                      <span>Chưa có thông số. </span>
                      <button
                        className="spec-link-btn"
                        onClick={() => handleAddItemClick(group.group_id)}
                      >
                        Thêm thông số đầu tiên
                      </button>
                    </div>
                  )}

                  {items.length > 0 && (
                    <table className="spec-table">
                      <thead>
                        <tr>
                          {selectMode && <th style={{ width: "36px" }}></th>}
                          <th style={{ width: "40px" }}>#</th>
                          <th>
                            <FaFlag className="lang-icon vi" /> Tiêu đề (VI)
                          </th>
                          <th>
                            <FaGlobe className="lang-icon en" /> Tiêu đề (EN)
                          </th>
                          <th>
                            <FaFlag className="lang-icon vi" /> Giá trị (VI)
                          </th>
                          <th>
                            <FaGlobe className="lang-icon en" /> Giá trị (EN)
                          </th>
                          <th style={{ width: "50px" }} title="So sánh">
                            <FaExchangeAlt />
                          </th>
                          <th style={{ width: "50px" }} title="Thông số">
                            <FaClipboardList />
                          </th>
                          <th style={{ width: "100px" }}>Thao tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items
                          .sort((a, b) => {
                            // Primary: sort by sort_order (if it's been set by drag-drop)
                            // Secondary: sort by spec_id (insertion order)
                            const aOrder = a.sort_order || 0;
                            const bOrder = b.sort_order || 0;
                            
                            if (aOrder !== bOrder) {
                              return aOrder - bOrder;
                            }
                            return a.spec_id - b.spec_id;
                          })
                          .map((item, idx) => (
                          <tr
                            key={item.spec_id}
                            draggable
                            className={`
                              ${editingItemId === item.spec_id ? "spec-row-editing" : ""}
                              ${draggedItemId === item.spec_id ? "spec-row-dragging" : ""}
                              ${dragOverItemId === item.spec_id ? "spec-row-drag-over" : ""}
                              ${selectMode && selectedItems.has(item.spec_id) ? "spec-row-selected" : ""}
                            `.trim()}
                            onDragStart={(e) => handleItemDragStart(e, item.spec_id)}
                            onDragOver={handleItemDragOver}
                            onDragEnter={() => handleItemDragEnter(item.spec_id)}
                            onDrop={(e) => handleItemDrop(e, group.group_id, item.spec_id)}
                            onDragEnd={handleItemDragEnd}
                          >
                            {selectMode && (
                              <td className="spec-td-checkbox">
                                <button
                                  className="spec-checkbox-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleSelectItem(item.spec_id, group.group_id);
                                  }}
                                >
                                  {selectedItems.has(item.spec_id) ? (
                                    <FaCheckSquare className="spec-checked" />
                                  ) : (
                                    <FaRegSquare />
                                  )}
                                </button>
                              </td>
                            )}
                            <td className="spec-td-order">
                              <FaGripVertical className="grip-icon" />
                              {idx + 1}
                            </td>
                            <td className="spec-td-title">
                              {item.item_type?.spec_title_vi || "—"}
                            </td>
                            <td className="spec-td-title en">
                              {item.item_type?.spec_title_en || (
                                <span className="spec-empty-text">—</span>
                              )}
                            </td>
                            <td className="spec-td-value">
                              {item.spec_value_vi || (
                                <span className="spec-empty-text">—</span>
                              )}
                            </td>
                            <td className="spec-td-value en">
                              {item.spec_value_en || (
                                <span className="spec-empty-text">—</span>
                              )}
                            </td>
                            <td className="spec-td-toggle">
                              <button
                                className={`spec-btn-toggle-sm ${item.show_on_comparison !== false ? "active" : ""}`}
                                onClick={() => handleToggleItemVisibility(item.spec_id, "show_on_comparison")}
                                title={item.show_on_comparison !== false ? "Hiển thị - Click để ẩn" : "Ẩn - Click để hiển thị"}
                              >
                                {item.show_on_comparison !== false ? <FaEye /> : <FaEyeSlash />}
                              </button>
                            </td>
                            <td className="spec-td-toggle">
                              <button
                                className={`spec-btn-toggle-sm ${item.show_on_specs !== false ? "active" : ""}`}
                                onClick={() => handleToggleItemVisibility(item.spec_id, "show_on_specs")}
                                title={item.show_on_specs !== false ? "Hiển thị - Click để ẩn" : "Ẩn - Click để hiển thị"}
                              >
                                {item.show_on_specs !== false ? <FaEye /> : <FaEyeSlash />}
                              </button>
                            </td>
                            <td className="spec-td-actions">
                              <button
                                className="spec-btn-icon-sm"
                                onClick={() => handleEditItem(item)}
                                title="Sửa"
                              >
                                <FaEdit />
                              </button>
                              <button
                                className="spec-btn-icon-sm danger"
                                onClick={() => handleDeleteItem(item.spec_id)}
                                title="Xóa"
                              >
                                <FaTrash />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Import Modal */}
      {showImportModal && (
        <div className="spec-modal-overlay" onClick={resetImportModal}>
          <div className="spec-modal" onClick={(e) => e.stopPropagation()}>
            <div className="spec-modal-header">
              <h3><FaFileImport /> Import Thông Số Từ Excel</h3>
              <button className="spec-btn-close" onClick={resetImportModal}>
                <FaTimes />
              </button>
            </div>
            
            <div className="spec-modal-body">
              {/* Instructions */}
              <div className="spec-import-instructions">
                <h4>Hướng dẫn:</h4>
                <ol>
                  <li>Tải file mẫu Excel</li>
                  <li>Điền thông số vào file theo định dạng</li>
                  <li>Upload file đã điền</li>
                </ol>
                <p className="spec-import-note">
                  <strong>Cột:</strong> Nhóm Thông số EN, Tên Thông Số EN, Thông số EN, Nhóm Thông số VN, Tên Thông Số VN, Thông số VN
                </p>
              </div>

              {/* Download Template */}
              <button 
                className="spec-btn-template"
                onClick={handleDownloadTemplate}
              >
                <FaDownload /> Tải File Mẫu Excel
              </button>

              {/* File Upload */}
              <div className="spec-file-upload">
                <label className="spec-file-label">
                  <FaUpload />
                  <span>{importFile ? importFile.name : 'Chọn file Excel/CSV...'}</span>
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              {/* Sheet Selector - shown when file has multiple sheets */}
              {importSheets.length > 1 && (
                <div className="spec-sheet-selector">
                  <label>Chọn Sheet:</label>
                  <select 
                    value={selectedSheet} 
                    onChange={(e) => setSelectedSheet(e.target.value)}
                  >
                    <option value="">-- Chọn sheet --</option>
                    {importSheets.map((s, idx) => (
                      <option key={idx} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Auto-Translate Toggle */}
              <div className="spec-auto-translate-toggle">
                <label className="spec-translate-checkbox">
                  <input
                    type="checkbox"
                    checked={autoTranslateImport}
                    onChange={(e) => setAutoTranslateImport(e.target.checked)}
                  />
                  <FaLanguage className="spec-translate-icon" />
                  <span>Tự động dịch</span>
                </label>
                <p className="spec-translate-hint">
                  Khi bật, hệ thống sẽ tự động dịch các cột còn thiếu (VD: file chỉ có tiếng Anh → tự động tạo tiếng Việt)
                </p>
              </div>

              {/* Import Result */}
              {importResult && (
                <div className={`spec-import-result ${importResult.success === importResult.total ? 'success' : 'warning'}`}>
                  <div className="spec-import-result-header">
                    {importResult.success === importResult.total ? (
                      <FaCheckCircle className="success-icon" />
                    ) : (
                      <FaExclamationTriangle className="warning-icon" />
                    )}
                    <span>Import hoàn tất: {importResult.success}/{importResult.total} thông số</span>
                  </div>
                  {importResult.errors?.length > 0 && (
                    <div className="spec-import-errors">
                      <strong>Lỗi:</strong>
                      <ul>
                        {importResult.errors.slice(0, 5).map((err, idx) => (
                          <li key={idx}>
                            {err.row ? `Dòng ${err.row}: ` : ''}{err.message}
                          </li>
                        ))}
                        {importResult.errors.length > 5 && (
                          <li>...và {importResult.errors.length - 5} lỗi khác</li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="spec-modal-footer">
              <button 
                className="spec-btn-cancel" 
                onClick={resetImportModal}
              >
                Đóng
              </button>
              <button 
                className="spec-btn-import-submit"
                onClick={handleImportFile}
                disabled={!importFile || importing}
              >
                {importing ? 'Đang import...' : 'Import'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
