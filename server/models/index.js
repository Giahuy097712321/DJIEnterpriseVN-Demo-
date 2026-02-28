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
const ComparisonGroup = require('./ComparisonGroup');
const ProductNavLink = require('./ProductNavLink');

// Thiết lập mối quan hệ (Associations)
ProductCategory.hasMany(ProductItem, { foreignKey: 'categoryId', as: 'items' });
ProductItem.belongsTo(ProductCategory, { foreignKey: 'categoryId', as: 'category' });

// Comparison Group associations
ComparisonGroup.hasMany(ProductItem, { foreignKey: 'comparison_group_id', as: 'products' });
ProductItem.belongsTo(ComparisonGroup, { foreignKey: 'comparison_group_id', as: 'comparison_group' });

// Parent product association (series product that owns this comparison group)
ComparisonGroup.belongsTo(ProductItem, { foreignKey: 'parent_product_id', as: 'parentProduct' });
ProductItem.hasOne(ComparisonGroup, { foreignKey: 'parent_product_id', as: 'ownedComparisonGroup' });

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

// Product Nav Links associations
ProductItem.hasMany(ProductNavLink, { foreignKey: 'product_id', as: 'nav_links' });
ProductNavLink.belongsTo(ProductItem, { foreignKey: 'product_id', as: 'product' });
ProductNavLink.belongsTo(ProductItem, { foreignKey: 'target_product_id', as: 'target_product' });
ProductNavLink.belongsTo(ComparisonGroup, { foreignKey: 'comparison_group_id', as: 'comparison_group' });
ComparisonGroup.hasMany(ProductNavLink, { foreignKey: 'comparison_group_id', as: 'nav_links' });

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
  GroupTypeItemType,
  ComparisonGroup,
  ProductNavLink,
};
