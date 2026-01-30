import React from "react";
import "./listCategories.css";

const mockCategories = [
  { id: 1, name: "An ninh công cộng", level: 1, parent: null },
  { id: 2, name: "Thực thi pháp luật", level: 1, parent: null },

  { id: 3, name: "Giám sát đô thị", level: 2, parent: 1 },
  { id: 4, name: "Điều tra hình sự", level: 2, parent: 2 },

  { id: 5, name: "Nhận thức tình huống", level: 3, parent: 4 },
  { id: 6, name: "Ứng phó ban đầu", level: 3, parent: 4 },

  { id: 7, name: "AI phân tích video", level: 4, parent: 5 }
];

/* build children */
const getChildren = (parentId) =>
  mockCategories.filter(item => item.parent === parentId);

const TreeNode = ({ node }) => {
  const children = getChildren(node.id);

  return (
    <div className="tree-node">
      <div className="tree-row">
        <span className={`level-badge level-${node.level}`}>
          LV {node.level}
        </span>
        <span className="tree-name">{node.name}</span>
      </div>

      {children.length > 0 && (
        <div className="tree-children">
          {children.map(child => (
            <TreeNode key={child.id} node={child} />
          ))}
        </div>
      )}
    </div>
  );
};

const ListCategories = () => {
  const level1List = mockCategories.filter(item => item.level === 1);

  return (
    <div className="category-tree-page">
      <h3>Danh Sách Tất Cả Danh Mục (Chưa có API)</h3>

      {level1List.map(root => (
        <div key={root.id} className="tree-root">
          <div className="tree-root-header">
            <span className="root-dot" />
            <span>{root.name}</span>
          </div>

          <div className="tree-root-body">
            <TreeNode node={root} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default ListCategories;
