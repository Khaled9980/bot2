const infraction = require('./مخالفة');
const myInfractions = require('./مخالفاتي');
const pay = require('./تسديد');
const payDropdown = require('./payDropdown');
const تصفيرمخالفات = require('./تصفير-مخالفات');

module.exports = { infraction, myInfractions, pay, payDropdown, تصفيرمخالفات, handleDropdown: infraction.handleDropdown };