import * as life from '../systems/life.js';
import * as economy from '../systems/economy.js';
import * as employment from '../systems/employment.js';
import * as property from '../systems/property.js';
import * as community from '../systems/community.js';
import * as hustle from '../systems/hustle.js';
import * as education from '../systems/education.js';
import * as inventory from '../systems/inventory.js';
import * as social from '../systems/social.js';
import * as districts from '../systems/districts.js';
import * as vehicles from '../systems/vehicles.js';
import * as business from '../systems/business-expansion.js';
import * as businessPortfolio from '../systems/businesses.js';
import * as streetMarket from '../systems/underground-market.js';
import * as underground from '../systems/underground.js';
import * as missions from '../systems/missions.js';
import * as online from '../systems/online-order.js';
import * as story from '../systems/story.js';
import * as profile from '../systems/profile.js';
import * as resources from '../systems/resources.js';
import * as gym from '../systems/gym.js';
import * as progression from '../systems/progression.js';
import * as gangs from '../systems/gang-warfare.js';
import * as scavenging from '../systems/scavenging.js';
import * as playerCreation from '../systems/player-creation.js';
import * as racing from '../systems/racing.js';
import * as itemMarket from '../systems/item-market.js';
import * as worldProgression from '../systems/world-progression.js';
import * as specialty from '../systems/specialty-store.js';
import * as forestry from '../systems/forestry.js';
import * as worldAssets from '../systems/world-assets.js';
export const ACTION_REGISTRY=Object.freeze({
 chopWood:forestry.chopWood,buyLumberMill:forestry.buyLumberMill,upgradeLumberMill:forestry.upgradeLumberMill,placeWorldAsset:worldAssets.placeWorldAsset,placeWorldAssetAtBusiness:worldAssets.placeWorldAssetAtBusiness,placeWorldAssetAtProperty:worldAssets.placeWorldAssetAtProperty,removeWorldAsset:worldAssets.removeWorldAsset,interactWorldAsset:worldAssets.interactWorldAsset,
 autoEquipGang:worldProgression.autoEquipGang,renameGang:gangs.renameGang,purchaseSpecialtyItem:specialty.purchaseSpecialtyItem,redeemMonthlyPromoCode:specialty.redeemMonthlyPromoCode,assignGangVehicle:worldProgression.assignGangVehicle,returnGangVehicle:worldProgression.returnGangVehicle,payGangHospitalBill:worldProgression.payGangHospitalBill,searchCityLoot:worldProgression.searchCityLoot,acceptLabOutputMission:worldProgression.acceptLabOutputMission,completeLabOutputMission:worldProgression.completeLabOutputMission,
 renamePlayer:profile.renamePlayer,updateCharacterDraft:playerCreation.updateCharacterDraft,createCharacter:playerCreation.createCharacter,trainStat:gym.trainStat,joinGym:gym.joinGym,buyGymStoreItem:gym.buyGymStoreItem,useGymStoreItem:gym.useGymStoreItem,formGang:gangs.formGang,recruitFighter:gangs.recruitFighter,equipGangMember:gangs.equipGangMember,unequipGangMember:gangs.unequipGangMember,startGangBattle:gangs.startGangBattle,fightGangRound:gangs.fightGangRound,retreatGangBattle:gangs.retreatGangBattle,attachGangMember:gangs.attachGangMember,recordGangEvent:gangs.recordGangEvent,setGangFocus:gangs.setGangFocus,startStreetFight:gangs.startStreetFight,refreshStreetFightOffers:gangs.refreshStreetFightOffers,spendGangMemberSkillPoint:gangs.spendGangMemberSkillPoint,trainGangMember:gangs.trainGangMember,useCommunityMedic:gangs.useCommunityMedic,resolveGangEncounterStep:gangs.resolveGangEncounterStep,resolveStreetFightOutcome:gangs.resolveStreetFightOutcome,maybeTriggerActivityGangAmbush:gangs.maybeTriggerActivityGangAmbush,startGangLieutenantChallenge:gangs.startGangLieutenantChallenge,startGangSpotRaid:gangs.startGangSpotRaid,startGangBossChallenge:gangs.startGangBossChallenge,resolveGangCampaignStep:gangs.resolveGangCampaignStep,takeOverGangLocation:gangs.takeOverGangLocation,cancelGangEncounter:gangs.cancelGangEncounter,searchDistrict:scavenging.searchDistrict,selectCharacterClass:resources.selectCharacterClass,startTraining:resources.startTraining,buyMorphineShots:resources.buyMorphineShots,meal:life.buyMeal,rest:life.rest,wash:life.washUp,deposit:(s,a)=>economy.transfer(s,'deposit',a),withdraw:(s,a)=>economy.transfer(s,'withdraw',a),hire:employment.getHired,work:employment.workShift,spendJobPoints:employment.spendJobPoints,spendPlayerSkillPoint:progression.spendPlayerSkillPoint,quitJob:employment.quitJob,buyHome:property.buyHome,moveHome:property.moveHome,upgradeHome:property.upgradeHome,restoreHome:property.restoreHome,allowRivalTakeover:property.allowRivalTakeover,buyStore:property.buyStore,restock:property.restock,priceStore:property.adjustPrice,maintainHome:property.maintainHome,setHomeRental:property.setHomeRental,collectHomeRent:property.collectHomeRent,invest:community.investCommunity,organize:community.organizeResidents,reviewMarket:community.reviewMarket,hustle:hustle.performOpportunity,study:education.study,
 buyItem:inventory.buyItem,craftItem:inventory.craftItem,equipItem:inventory.equipItem,unequipItem:inventory.unequipItem,useItem:inventory.useItem,sellItem:inventory.sellItem,meetContact:social.meetContact,buildRelationship:social.buildRelationship,joinCrew:social.joinCrew,joinOrganization:social.joinOrganization,leaveOrganization:social.leaveOrganization,leaveCrew:social.leaveCrew,travel:districts.travel,explore:districts.explore,buyVehicle:vehicles.buyVehicle,setActiveVehicle:vehicles.setActiveVehicle,maintainVehicle:vehicles.maintainVehicle,upgradeBusiness:business.upgradeBusiness,operateBusiness:business.operateBusiness,buyBusinessAsset:businessPortfolio.buyBusinessAsset,upgradeBusinessAsset:businessPortfolio.upgradeBusinessAsset,repairBusinessAsset:businessPortfolio.repairBusinessAsset,operateBusinessAsset:businessPortfolio.operateBusinessAsset,collectBusinessIncome:businessPortfolio.collectBusinessIncome,assignBusinessGuard:businessPortfolio.assignBusinessGuard,removeBusinessGuard:businessPortfolio.removeBusinessGuard,visitBusinessLocation:businessPortfolio.visitBusinessLocation,completeBusinessMission:businessPortfolio.completeBusinessMission,weakenBlackMarketOccupants:businessPortfolio.weakenBlackMarketOccupants,buyTradeGood:streetMarket.buyTradeGood,sellTradeGood:streetMarket.sellTradeGood,shiftMarket:streetMarket.shiftMarket,buyDrugLab:streetMarket.buyDrugLab,startLabProduction:streetMarket.startLabProduction,collectLabProduction:streetMarket.collectLabProduction,buyRaceCarUpgrade:racing.buyRaceCarUpgrade,enterCarRace:racing.enterCarRace,buyRaceHorse:racing.buyRaceHorse,trainRaceHorse:racing.trainRaceHorse,enterHorseRace:racing.enterHorseRace,listMarketItem:itemMarket.listMarketItem,buyMarketListing:itemMarket.buyMarketListing,fillMarketListing:itemMarket.fillMarketListing,cancelMarketListing:itemMarket.cancelMarketListing,instantSellToMarket:itemMarket.instantSellToMarket,underground:underground.runUndergroundActivity,refreshMission:missions.refreshMission,acceptMission:missions.acceptMission,advanceMissionStage:missions.advanceMissionStage,completeMissionStage:missions.completeMissionStage,completeMission:missions.completeMission,abandonMission:missions.abandonMission,orderOnline:online.orderOnline,startChapter:story.startChapter,resolveChapter:story.resolveChapter
});
