const Login = require('./Login');
const Industry = require('./Industry');
const Banner = require('./Banner');
const Ecosystem = require('./Ecosystem');
const ProductCategory = require('./ProductCategory');
const ProductItem = require('./ProductItem');
const Blog = require('./Blog');
const UserStore = require('./UserStore');
const LearningCenter = require('./LearningCenter');
const SpecGroupType = require('./SpecGroupType');
const SpecItemType = require('./SpecItemType');
const SpecGroup = require('./SpecGroup');
const SpecItem = require('./SpecItem');
const GroupTypeItemType = require('./GroupTypeItemType');

// Thiết lập mối quan hệ (Associations)
ProductCategory.hasMany(ProductItem, { foreignKey: 'categoryId', as: 'items' });
ProductItem.belongsTo(ProductCategory, { foreignKey: 'categoryId', as: 'category' });

// Specs associations
SpecGroupType.hasMany(SpecGroup, { foreignKey: 'group_type_id', as: 'spec_groups' });
SpecGroup.belongsTo(SpecGroupType, { foreignKey: 'group_type_id', as: 'group_type' });

SpecItemType.hasMany(SpecItem, { foreignKey: 'spec_item_type_id', as: 'spec_items' });
SpecItem.belongsTo(SpecItemType, { foreignKey: 'spec_item_type_id', as: 'item_type' });

ProductItem.hasMany(SpecGroup, { foreignKey: 'product_id', as: 'spec_groups' });
SpecGroup.belongsTo(ProductItem, { foreignKey: 'product_id', as: 'product' });

SpecGroup.hasMany(SpecItem, { foreignKey: 'group_id', as: 'spec_items' });
SpecItem.belongsTo(SpecGroup, { foreignKey: 'group_id', as: 'group' });

// Many-to-many: GroupType <-> ItemType (qua junction table)
SpecGroupType.belongsToMany(SpecItemType, {
  through: GroupTypeItemType,
  foreignKey: 'group_type_id',
  otherKey: 'spec_item_type_id',
  as: 'item_types'
});
SpecItemType.belongsToMany(SpecGroupType, {
  through: GroupTypeItemType,
  foreignKey: 'spec_item_type_id',
  otherKey: 'group_type_id',
  as: 'group_types'
});

module.exports = {
  Login,
  Industry,
  Banner,
  Ecosystem,
  ProductCategory,
  ProductItem,
  Blog,
  UserStore,
  LearningCenter,
  SpecGroupType,
  SpecItemType,
  SpecGroup,
  SpecItem,
  GroupTypeItemType
};
