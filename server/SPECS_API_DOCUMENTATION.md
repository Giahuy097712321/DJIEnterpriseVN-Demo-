# API Specs Documentation

## Tổng quan
API Specs cho phép quản lý các đặc tính kỹ thuật (specifications) của sản phẩm. Mỗi sản phẩm có nhiều nhóm spec (spec_groups), mỗi nhóm chứa nhiều item spec (spec_items).

## Cơ sở dữ liệu
### Bảng `spec_groups`
- `group_id` (INT, PK, Auto Increment): ID của nhóm spec
- `product_id` (INT, FK): ID sản phẩm liên kết
- `group_title` (VARCHAR 255): Tên nhóm (ví dụ: "Display", "Performance", "Camera")
- `sort_order` (INT, Default: 0): Thứ tự sắp xếp

### Bảng `spec_items`
- `spec_id` (INT, PK, Auto Increment): ID của item spec
- `group_id` (INT, FK): ID của nhóm spec cha
- `spec_title` (VARCHAR 255): Tên đặc tính (ví dụ: "Screen Size", "Resolution")
- `spec_value` (TEXT): Giá trị đặc tính (ví dụ: "6.7 inch", "2400 x 1080")
- `sort_order` (INT, Default: 0): Thứ tự sắp xếp

## API Endpoints

### 1. Lấy các nhóm spec theo product_id
```
GET /api/specs/groups?product_id=1
```
**Query Parameters:**
- `product_id` (bắt buộc): ID của sản phẩm

**Response:**
```json
[
  {
    "group_id": 1,
    "product_id": 1,
    "group_title": "Display",
    "sort_order": 1
  },
  {
    "group_id": 2,
    "product_id": 1,
    "group_title": "Performance",
    "sort_order": 2
  }
]
```

### 2. Lấy các item spec theo group_id
```
GET /api/specs/items?group_id=1
```
**Query Parameters:**
- `group_id` (bắt buộc): ID của nhóm spec

**Response:**
```json
[
  {
    "spec_id": 1,
    "group_id": 1,
    "spec_title": "Screen Size",
    "spec_value": "6.7 inch",
    "sort_order": 1
  },
  {
    "spec_id": 2,
    "group_id": 1,
    "spec_title": "Resolution",
    "spec_value": "2400 x 1080",
    "sort_order": 2
  }
]
```

### 3. Lấy toàn bộ specs của một sản phẩm (groups + items)
```
GET /api/specs/products/:product_id
```
**URL Parameters:**
- `product_id`: ID của sản phẩm

**Response:**
```json
[
  {
    "group_id": 1,
    "product_id": 1,
    "group_title": "Display",
    "sort_order": 1,
    "items": [
      {
        "spec_id": 1,
        "group_id": 1,
        "spec_title": "Screen Size",
        "spec_value": "6.7 inch",
        "sort_order": 1
      },
      {
        "spec_id": 2,
        "group_id": 1,
        "spec_title": "Resolution",
        "spec_value": "2400 x 1080",
        "sort_order": 2
      }
    ]
  }
]
```

### 4. Lấy một nhóm spec cụ thể với các item của nó
```
GET /api/specs/groups/:group_id/items
```
**URL Parameters:**
- `group_id`: ID của nhóm spec

**Response:**
```json
{
  "group": {
    "group_id": 1,
    "product_id": 1,
    "group_title": "Display",
    "sort_order": 1
  },
  "items": [
    {
      "spec_id": 1,
      "group_id": 1,
      "spec_title": "Screen Size",
      "spec_value": "6.7 inch",
      "sort_order": 1
    },
    {
      "spec_id": 2,
      "group_id": 1,
      "spec_title": "Resolution",
      "spec_value": "2400 x 1080",
      "sort_order": 2
    }
  ]
}
```

### 5. Thêm nhóm spec mới (Admin)
```
POST /api/specs/groups
```
**Request Body:**
```json
{
  "product_id": 1,
  "group_title": "Battery",
  "sort_order": 4
}
```
**Response:**
```json
{
  "group_id": 4,
  "product_id": 1,
  "group_title": "Battery",
  "sort_order": 4
}
```

### 6. Thêm item spec mới (Admin)
```
POST /api/specs/items
```
**Request Body:**
```json
{
  "group_id": 1,
  "spec_title": "Refresh Rate",
  "spec_value": "120Hz",
  "sort_order": 3
}
```
**Response:**
```json
{
  "spec_id": 4,
  "group_id": 1,
  "spec_title": "Refresh Rate",
  "spec_value": "120Hz",
  "sort_order": 3
}
```

### 7. Cập nhật nhóm spec (Admin)
```
PUT /api/specs/groups/:group_id
```
**URL Parameters:**
- `group_id`: ID của nhóm spec

**Request Body:**
```json
{
  "group_title": "Hiệu năng",
  "sort_order": 2
}
```
**Response:**
```json
{
  "group_id": 2,
  "product_id": 1,
  "group_title": "Hiệu năng",
  "sort_order": 2
}
```

### 8. Cập nhật item spec (Admin)
```
PUT /api/specs/items/:spec_id
```
**URL Parameters:**
- `spec_id`: ID của item spec

**Request Body:**
```json
{
  "spec_title": "Dung lượng hình ảnh",
  "spec_value": "200MP",
  "sort_order": 1
}
```
**Response:**
```json
{
  "spec_id": 3,
  "group_id": 3,
  "spec_title": "Dung lượng hình ảnh",
  "spec_value": "200MP",
  "sort_order": 1
}
```

### 9. Xóa nhóm spec (Admin)
```
DELETE /api/specs/groups/:group_id
```
**URL Parameters:**
- `group_id`: ID của nhóm spec

**Response:**
```json
{
  "message": "Xóa nhóm spec thành công"
}
```
*Note: Xóa nhóm spec sẽ tự động xóa tất cả items trong nhóm đó*

### 10. Xóa item spec (Admin)
```
DELETE /api/specs/items/:spec_id
```
**URL Parameters:**
- `spec_id`: ID của item spec

**Response:**
```json
{
  "message": "Xóa item spec thành công"
}
```

## Ví dụ sử dụng Frontend

### ReactJS Example
```javascript
// Lấy tất cả specs của một sản phẩm
const fetchProductSpecs = async (productId) => {
  try {
    const response = await fetch(`http://localhost:5000/api/specs/products/${productId}`);
    const data = await response.json();
    console.log(data); // Array of spec groups with items
  } catch (error) {
    console.error('Error fetching specs:', error);
  }
};

// Thêm spec group mới
const addSpecGroup = async (productId, groupTitle) => {
  try {
    const response = await fetch('http://localhost:5000/api/specs/groups', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        product_id: productId,
        group_title: groupTitle,
        sort_order: 1
      })
    });
    const newGroup = await response.json();
    console.log('New group created:', newGroup);
  } catch (error) {
    console.error('Error creating group:', error);
  }
};

// Thêm spec item mới
const addSpecItem = async (groupId, specTitle, specValue) => {
  try {
    const response = await fetch('http://localhost:5000/api/specs/items', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        group_id: groupId,
        spec_title: specTitle,
        spec_value: specValue,
        sort_order: 1
      })
    });
    const newItem = await response.json();
    console.log('New item created:', newItem);
  } catch (error) {
    console.error('Error creating item:', error);
  }
};
```

## Cấu trúc dữ liệu ví dụ
Dựa trên dữ liệu trong `spec_groups.sql` và `spec_items.sql`:

Product (ID: 1) có các specs:
- **Display** (group_id: 1)
  - Screen Size: 6.7 inch
  - Resolution: 2400 x 1080
  - Refresh Rate: 120Hz
  - Panel Type: AMOLED
- **Performance** (group_id: 2)
  - ... (các items khác)
- **Camera** (group_id: 3)
  - ... (các items khác)
- **Battery** (group_id: 4)
  - ... (các items khác)

## Thặng dư
Tất cả API đều có xử lý lỗi và trả về thông báo lỗi phù hợp khi có vấn đề.
