sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/m/BusyDialog",
	"sap/ui/model/Filter",
	"ZHR_PROM_TOOL/model/formatter",
	"sap/m/MessageToast",
	"sap/m/MessageBox",
	"sap/ui/model/Sorter",
	"sap/ui/model/FilterOperator",
	"sap/ui/model/FilterType",
	"sap/ui/table/library",
], function(Controller, BusyDialog, Filter, formatter, MessageToast, MessageBox, Sorter, FilterOperator, FilterType, library) {
	"use strict";

	// shortcut for sap.ui.table.SortOrder
	var SortOrder = library.SortOrder;

	return Controller.extend("ZHR_PROM_TOOL.controller.View1", {

		formatter: formatter,

		onInit: function() {
			var oComponent = this.getOwnerComponent();

			/* Get Models */
			this.mSrv = this.getOwnerComponent().getModel();
			this.mRotationSchSrv = this.getOwnerComponent().getModel("mRotationSch");
			this.mMyProfileSrv = this.getOwnerComponent().getModel("mMyProfile");
			this.oBundle = oComponent.getModel("i18n").getResourceBundle();
			this.oBusy = new BusyDialog();
			this.oBusy.setBusyIndicatorDelay(0);

			this.loadCurrentUserDetails(); // Load Current User Details
			var oUrlService = sap.ushell.Container.getService("URLParsing"),
				oHash = oUrlService.parseShellHash(window.location.hash),
				sAction = oHash.action;
			//	var sAction = 'mpdc';
			this.getOwnerComponent().getModel("local").setProperty("/action", sAction);
			if (this.getOwnerComponent().getModel("local").getProperty("/action") === 'manage') {
				this.loadPromotionYearSel(); // Load Details required for Promotion Year Selection Dialog
			} else if (this.getOwnerComponent().getModel("local").getProperty("/action") === 'fpdc') {
				this.getOwnerComponent().getModel("local").setProperty("/PdcType", 'F');
				this.loadPdcSelection(); // Load Details required for FPDC Promotion Year Selection Dialog
			} else if (this.getOwnerComponent().getModel("local").getProperty("/action") === 'mpdc') {
				this.getOwnerComponent().getModel("local").setProperty("/PdcType", 'M');
				this.loadPdcSelection(); // Load Details required for MPDC Promotion Year Selection Dialog
			}
			var facet01  = {
				lItems: [
					{
						Key: "Pernr", 
						Title:this.oBundle.getText("Sec1_ColumnText_PersonnelNumber"),
						Items: []
					},
					{
						Key: "Ename", 
						Title:this.oBundle.getText("Sec1_ColumnText_Name_LastName"),
						Items: []
					},
					{
						Key: "JobCode", 
						Title:this.oBundle.getText("Sec1_ColumnText_JobCode"),
						Items: []
					},
					{
						Key: "PlansText", 
						Title:this.oBundle.getText("Sec1_ColumnText_PositionName"),
						Items: []
					},
					{
						Key: "Psg", 
						Title:this.oBundle.getText("Sec1_ColumnText_CurrentPSG"),
						Items: []
					},
					{
						Key: "LastPsgChangeDate", 
						Title:this.oBundle.getText("Sec1_ColumnText_PrevPSGDate"),
						Items: []
					},
					{
						Key: "Co", 
						Title:this.oBundle.getText("Sec1_ColumnText_CurrentCO"),
						Items: []
					},
					{
						Key: "MaxPsg", 
						Title:this.oBundle.getText("Sec1_ColumnText_MaxPositionPSG"),
						Items: []
					},
					{
						Key: "Manager", 
						Title:this.oBundle.getText("Sec1_ColumnText_ManagerId"),
						Items: []
					},
					{
						Key: "Lsnam", 
						Title:this.oBundle.getText("Sec1_ColumnText_ManagerName"),
						Items: []
					},
					{
						Key: "Decision", 
						Title:this.oBundle.getText("Sec1_ColumnText_Promote"),
						Items: []
					},
					{
						Key: "PlannedPsg", 
						Title:this.oBundle.getText("Sec1_ColumnText_NewPSG"),
						Items: []
					}
					]
			};
			var facetModel = new sap.ui.model.json.JSONModel(facet01);
			this.getView().setModel(facetModel,"ofacetModel");

		},

		/* Load Current User Details */
		loadCurrentUserDetails: function() {
			var that = this;
			this.oBusy.open();

			var CurrentUserSet = new Promise(function(resolve, reject) {
				/* get user details like employee id, name, department, Job */
				that.mRotationSchSrv.read("/CurrentUserSet", {
					success: function(data) {
						that.getOwnerComponent().getModel("local").setProperty("/CurrentUserSet", data.results[0]);
						/* get user picture */
						var EmployeePictureSet = new Promise(function(resolve, reject) {
							that.mMyProfileSrv.read("/EmployeePictureSet('" + data.results[0].Pernr + "')", {
								success: function(data) {
									console.log("EmployeePictureSet", data);
									that.getOwnerComponent().getModel("local").setProperty("/showEmployeePicture", true);
									that.getOwnerComponent().getModel("local").setProperty("/EmployeePictureSet", data);
									resolve();
								},
								error: function() {}
							});
						});
						resolve();
					},
					error: function() {}
				});
			});
			Promise.all([CurrentUserSet]).then(function() {
				that.oBusy.close();
			});
		},

		/*  Load Details required for Promotion Year Selection Dialog */
		loadPromotionYearSel: function() {
			var that = this;
			this.oBusy.open();
			var selYear = new Date().getFullYear();

			var ControlRecordSet = new Promise(function(resolve, reject) {
					that.mSrv.read("/ControlRecordSet",{
					filters: [
							new Filter("Year", "EQ", selYear)
						],
						success: function(data) {
							console.log("ControlRecordSet", data.results);
							that.getOwnerComponent().getModel("local").setProperty("/ControlRecordSet", data.results);
							resolve();
						},
						error: function() {}
					});
				}),
				FixValListSet = new Promise(function(resolve, reject) {
					that.mSrv.read("/FixValListSet", {
						success: function(data) {
							console.log("FixValListSet", data.results);
							that.getOwnerComponent().getModel("local").setProperty("/FixValListSet", data.results);
							resolve();
						},
						error: function() {}
					});
				});
			Promise.all([ControlRecordSet, FixValListSet]).then(function() {
				that.oBusy.close();
			});

			this.selectionDialog = sap.ui.xmlfragment("ZHR_PROM_TOOL.view.fragments.PromotionYearSelection", this);
			this.getView().addDependent(this.selectionDialog);
			this.selectionDialog.open();
		},
		
		onPromoYearChange:function(oEvt){
				var that = this;
			this.oBusy.open();
			if(oEvt.getSource().getSelected()===false){
					that.mSrv.read("/ControlRecordSet",{
					filters: [
							new Filter("Year", "EQ", new Date().getFullYear())
						],
						success: function(data) {
							console.log("ControlRecordSet", data.results);
							that.getOwnerComponent().getModel("local").setProperty("/ControlRecordSet", data.results);
							that.oBusy.close();
						},
						error: function() {}
					});
			}
			else{
				that.mSrv.read("/ControlRecordSet",{
						success: function(data) {
							console.log("ControlRecordSet", data.results);
							that.getOwnerComponent().getModel("local").setProperty("/ControlRecordSet", data.results);
							that.oBusy.close();
						},
						error: function() {}
					});	
			}
				
		},

		/*  Load Details required for PDC Promotion Year Selection Dialog */
		loadPdcSelection: function() {
			var that = this;
			this.oBusy.open();

			var HrbpDepartmentSet = new Promise(function(resolve, reject) {
					that.mSrv.read("/HrbpDepartmentSet", {
						filters: [
							new Filter("PdcType", "EQ", that.getOwnerComponent().getModel("local").getProperty("/PdcType")),
							new Filter("Year", "EQ", new Date().getFullYear())
						],
						and:true,
						success: function(data) {
							console.log("HrbpDepartmentSet", data.results);
							that.getOwnerComponent().getModel("local").setProperty("/HrbpDepartmentSet", data.results);
							resolve();
						},
						error: function() {}
					});
				}),
				FixValListSet = new Promise(function(resolve, reject) {
					that.mSrv.read("/FixValListSet", {
						success: function(data) {
							console.log("FixValListSet", data.results);
							that.getOwnerComponent().getModel("local").setProperty("/FixValListSet", data.results);
							resolve();
						},
						error: function() {}
					});
				});
			Promise.all([HrbpDepartmentSet, FixValListSet]).then(function() {
				that.oBusy.close();
			});

			this.getOwnerComponent().getModel("local").setProperty("/EnablePdcSelectionButton", false);

			this.pdcSelectionDialog = sap.ui.xmlfragment("ZHR_PROM_TOOL.view.fragments.PdcSelection", this);
			this.getView().addDependent(this.pdcSelectionDialog);
			this.pdcSelectionDialog.open();
		},
		
		onPDCYearChange:function(oEvt){
				var that = this;
			this.oBusy.open();
			if(oEvt.getSource().getSelected()===false){
					
					that.mSrv.read("/HrbpDepartmentSet", {
						filters: [
							new Filter("PdcType", "EQ", that.getOwnerComponent().getModel("local").getProperty("/PdcType")),
							new Filter("Year", "EQ", new Date().getFullYear())
						],
						and:true,
						success: function(data) {
							console.log("HrbpDepartmentSet", data.results);
							that.getOwnerComponent().getModel("local").setProperty("/HrbpDepartmentSet", data.results);
							that.oBusy.close();
						},
						error: function() {}
					});
			}
			else
			{
				
					that.mSrv.read("/HrbpDepartmentSet", {
						filters: [
							new Filter("PdcType", "EQ", that.getOwnerComponent().getModel("local").getProperty("/PdcType"))
						],
						success: function(data) {
							console.log("HrbpDepartmentSet", data.results);
							that.getOwnerComponent().getModel("local").setProperty("/HrbpDepartmentSet", data.results);
							that.oBusy.close();
						},
						error: function() {}
					});	
			}
				
		},

		/* On close promotion year selection dialog box */
		onCloseDialog: function() {
			if (sap.ui.getCore().byId("idPromotionYearSel").getSelectedItem()) { // Check if any row is selected
				var that = this,
					selectedItem = sap.ui.getCore().byId("idPromotionYearSel").getSelectedContextPaths()[0];
				/* Data for Action Set - Approve/Send Back */
				this.getOwnerComponent().getModel("local").setProperty("/commentSet", this.getOwnerComponent().getModel("local").getProperty(
					selectedItem));
				var tempStatus = this.getOwnerComponent().getModel("local").getProperty(selectedItem).Status;
				if(tempStatus == "2" || tempStatus == "3" || tempStatus == "5" ){
					this.getView().byId("btnIdSubmit").setEnabled(false);
				}
				this.getOwnerComponent().getModel("local").setProperty("/Status", this.getOwnerComponent().getModel("local").getProperty(
					selectedItem).Status);
				this.getOwnerComponent().getModel("local").setProperty("/HighManagerComment", this.getOwnerComponent().getModel("local").getProperty(
					selectedItem).HighManagerComment);

				this.selectionDialog.close();
				this.oBusy.open();

				var PromotionListSet = new Promise(function(resolve, reject) {
					that.mSrv.read("/PromotionListSet", {
						filters: [
							new Filter("Manager", "EQ", that.getOwnerComponent().getModel("local").getProperty(
								selectedItem).Manager),
							new Filter("Year", "EQ", that.getOwnerComponent().getModel("local").getProperty(
								selectedItem).Year)
						],
						urlParameters: {
							"$expand": "PromotionListSet"
						},
						success: function(data) {
							console.log("PromotionListSet", data);
							var resultSet = that.formatPromotionList(data); // Format Promotion list data
							that.getOwnerComponent().getModel("local").setProperty("/PromotionListSet", resultSet);
							that.getPromotionByGradeData(); // Load data for Promotion by Grade Table
							resolve();
						},
						error: function() {}
					});
				});
				Promise.all([PromotionListSet]).then(function() {
					that.oBusy.close();
				});

				this.getChartDetails(); // Get Pie chart details
			} else {
				MessageBox.alert("Kindly select from the list");
			}
		},

		onClosePdcDialog: function() {
			if (sap.ui.getCore().byId("idPdcPromotionYearSel").getSelectedItem()) { // Check if any row is selected
				var that = this;
				this.pdcSelectedItem = sap.ui.getCore().byId("idPdcPromotionYearSel").getSelectedContextPaths()[0];
				this.getOwnerComponent().getModel("local").setProperty("/Stext", this.getOwnerComponent().getModel("local").getProperty(
					this.pdcSelectedItem).Stext);
				this.getOwnerComponent().getModel("local").setProperty("/ManagerName", this.getOwnerComponent().getModel("local").getProperty(
					this.pdcSelectedItem).ManagerName);
				this.oBusy.open();
				var PdcListSet = new Promise(function(resolve, reject) {
						that.mSrv.read("/PdcListSet", {
							filters: [
								new Filter("Manager", "EQ", that.getOwnerComponent().getModel("local").getProperty(
									that.pdcSelectedItem).Manager),
								new Filter("Orgeh", "EQ", that.getOwnerComponent().getModel("local").getProperty(
									that.pdcSelectedItem).Orgeh),
								new Filter("Year", "EQ", that.getOwnerComponent().getModel("local").getProperty(
									that.pdcSelectedItem).Year),
								new Filter("PdcType", "EQ", that.getOwnerComponent().getModel("local").getProperty(
									"/PdcType"))
							],
							success: function(data) {
									var separateOut1 = function(arr) {
									   if(!arr.length){
									      return [];
									   };
									   var res = {};
									   var keys = Object.keys(arr[0]);
									   var facetArr = that.getView().getModel("ofacetModel").getProperty("/lItems");
									   keys.forEach(key => {
									      arr.forEach(el => {
									         if(res.hasOwnProperty(key)){
									         	function keyExists(keyId) {
												  return res[key].some(function(eArr) {
												    return eArr.Key === keyId;
												  }); 
												}
												if(!keyExists(el[key]))
												{
									            	res[key].push({Key: el[key], Text: el[key]});
												}
									         }else{
									            res[key] = [{Key: el[key], Text: el[key]}];
									         };
									      });
									      
									      var index = facetArr.findIndex(function(facet) {
											  return facet.Key == key;
											});
											if(index >= 0){
												var keyPath = "/lItems/" + index ;
												var itemPath = keyPath + "/Items"
												that.getView().getModel("ofacetModel").setProperty(itemPath,res[key]);
											}
									   });
									   return res;
									};
									var resArr = separateOut1(data.results);
								//end of facet filter code
								that.getOwnerComponent().getModel("local").setProperty("/PdcListSet", data.results);
								//	that.getPromotionByGradeData(); // Load data for Promotion by Grade Table
								var DistribPsgSet = new Promise(function(resolve, reject) {
									that.mSrv.read("/DistribPsgSet", {
										urlParameters: {
											"Pyear": that.getOwnerComponent().getModel("local").getProperty(that.pdcSelectedItem).Year,
											"Pmngr": that.getOwnerComponent().getModel("local").getProperty(that.pdcSelectedItem).Manager,
											"Orgeh": that.getOwnerComponent().getModel("local").getProperty(that.pdcSelectedItem).Orgeh,
											"PdcType": that.getOwnerComponent().getModel("local").getProperty("/PdcType")
										},
										success: function(data) {
											that.getOwnerComponent().getModel("local").setProperty("/DistribPsgSet", data.results);
											that.refreshPromoteByGradeTable(); // Refresh Table data
											that.getOwnerComponent().getModel("local").refresh();
											that.oBusy.close();
											that.pdcSelectionDialog.close();
											resolve();
										},
										error: function() {}
									});
								});
								resolve();
							},
							error: function() {}
						});
					}),
					UserParamsSet = new Promise(function(resolve, reject) {
						that.mSrv.read("/UserParamsSet('" + that.getOwnerComponent().getModel("local").getProperty("/CurrentUserSet/Pernr") + "')", {
							success: function(data) {
								//this is hardcoded as per ask
								data.IsReportManager = true; 
								console.log("UserParamsSet", data);
								that.getOwnerComponent().getModel("local").setProperty("/UserParamsSet", data);
								resolve();
							},
							error: function() {}
						});
					});
				that.getChartDetails(); // Get Pie chart details
				/*	Promise.all([PdcListSet, UserParamsSet]).then(function() {
						that.oBusy.close();
					});*/

			} else {
				MessageBox.alert("Kindly select from the list");
				this.pdcSelectionDialog.close();
			}
			this.getOwnerComponent().getModel("local").setProperty("/globalFilter", ''); // Clear Search Value from PDC Promotion List table
		},

		onSearchPdc: function(oEvent) {
			if (this.getView().byId("searchField").getValue()) {
				var oFilter = new Filter([
					new Filter("Pernr", FilterOperator.Contains, this.getView().byId("searchField").getValue()),
					new Filter("Ename", FilterOperator.Contains, this.getView().byId("searchField").getValue())
				], false);
			}
			this.getView().byId("idPdcPromotionsTable").getBinding().filter(oFilter, FilterType.Application);
		},

		/* Clear filters from PDC Promotion Table */
		clearAllFilters: function(oEvent) {
			this.getOwnerComponent().getModel("local").setProperty("/globalFilter", ''); // Clear Search Field 
			this.getView().byId("idPdcPromotionsTable").getBinding().filter(null, FilterType.Application); // Remove Search Field Filter

			var aColumns = this.byId("idPdcPromotionsTable").getColumns();
			for (var i = 0; i < aColumns.length; i++) {
				this.byId("idPdcPromotionsTable").filter(aColumns[i], null); // Clear filters on all columns
			}
			this.getView().byId("idFacetFilter").getAggregation("resetButton").firePress();
			
			
		/*	for (var i = 0; i < aFacetFilterLists.length; i++) {
				aFacetFilterLists[i].setSelectedKeys();
			}

			this._applyFilter([]);*/

		},

		/* Load data for Promotion by Grade Table */
		getPromotionByGradeData: function() {
			var that = this;
			if (this.getOwnerComponent().getModel("local").getProperty("/action") === 'manage') {
				var urlParameters = {
					"Pyear": that.getOwnerComponent().getModel("local").getProperty("/commentSet").Year,
					"Pmngr": that.getOwnerComponent().getModel("local").getProperty("/commentSet").Manager
				};
			} else {
				var urlParameters = {
					"Pyear": that.getOwnerComponent().getModel("local").getProperty(that.pdcSelectedItem).Year,
					"Pmngr": that.getOwnerComponent().getModel("local").getProperty(that.pdcSelectedItem).Manager,
					"Orgeh": that.getOwnerComponent().getModel("local").getProperty(that.pdcSelectedItem).Orgeh,
					"PdcType": that.getOwnerComponent().getModel("local").getProperty("/PdcType")
				};
			}
			that.oBusy.open();
			var DistribPsgSet = new Promise(function(resolve, reject) {
				that.mSrv.read("/DistribPsgSet", {
					urlParameters: urlParameters,
					success: function(data) {
						that.oBusy.open();
						that.getOwnerComponent().getModel("local").setProperty("/DistribPsgSet", data.results);
						that.refreshPromoteByGradeTable(); // Refresh Table data
						that.getOwnerComponent().getModel("local").refresh();
						that.oBusy.close();
						resolve();
					},
					error: function() {}
				});
			});
			/*	Promise.all([DistribPsgSet]).then(function() {
					that.oBusy.close();
				});*/
		},

		refreshPromoteByGradeTable: function() {
			var CurrentDistribPsgSet = [],
				that = this,
				promotedWorkforce = 0,
				modelProperty = "/PromotionListSet";
			if (this.getOwnerComponent().getModel("local").getProperty("/action") === 'fpdc' || this.getOwnerComponent().getModel("local").getProperty(
					"/action") === 'mpdc') {
				modelProperty = "/PdcListSet";
			}

			this.getOwnerComponent().getModel("local").getProperty(modelProperty).forEach(function(item) {
				var i = CurrentDistribPsgSet.findIndex(x => x.Items === item.PlannedPsg);
				if (i <= -1) {
					promotedWorkforce = parseInt(that.getOwnerComponent().getModel("local").getProperty(modelProperty).filter((obj) => obj.Decision ===
						'Y' && obj.PlannedPsg === item.PlannedPsg && !obj.IsPersgEq3).length);
					if (promotedWorkforce > 0) {
						CurrentDistribPsgSet.push({
							"Items": item.PlannedPsg,
							"Number": promotedWorkforce
						});
					}
				}
			});

			CurrentDistribPsgSet.push({
				"Items": "Total",
				"Number": "0.00"
			});

			var PromotionByGradeSet_temp = this.getOwnerComponent().getModel("local").getProperty("/DistribPsgSet").concat(CurrentDistribPsgSet);
			PromotionByGradeSet_temp.sort(function(a, b) {
				return parseInt(a.Items) - parseInt(b.Items);
			});

			var PromotionByGradeSet = [];
			PromotionByGradeSet_temp.forEach(function(item) {
				var i = PromotionByGradeSet.findIndex(x => x.Items === item.Items);
				if (i <= -1) {
					PromotionByGradeSet.push({
						"Items": item.Items,
						"Number": item.Number
					});
				} else {
					PromotionByGradeSet[i].Number = parseInt(item.Number) + parseInt(PromotionByGradeSet[i].Number);
				}
			});

			this.getOwnerComponent().getModel("local").setProperty("/PromotionByGradeSet", PromotionByGradeSet); // Get Column names

			var total = 0;
			for (var j = 0; j < PromotionByGradeSet.length; j++) {
				total += parseInt(PromotionByGradeSet[j].Number);
			}

			var PromotionByGradeValueSet = [];
			var object = {};
			for (var i = 0; i < PromotionByGradeSet.length; i++) {
				if (total === 0) {
					object[PromotionByGradeSet[i].Items] = "0.00";
				} else {
					object[PromotionByGradeSet[i].Items] = parseFloat((parseInt(PromotionByGradeSet[i].Number) / parseInt(total)) * 100).toFixed(2);
				}
			}
			PromotionByGradeValueSet.push(object);
			if (total > 0) {
				PromotionByGradeValueSet[0]["Total"] = parseFloat((parseInt(total) / parseInt(total)) * 100).toFixed(2);
			}

			var oDynamicModel = new sap.ui.model.json.JSONModel();

			oDynamicModel.setData({
				rows: PromotionByGradeValueSet
			});

			this.getView().byId("idPromotionByGrade").setModel(oDynamicModel);
			this.getView().byId("idPromotionByGrade").bindItems("/rows", function(index, context) {
				var obj = context.getObject();
				var row = new sap.m.ColumnListItem();

				for (var k in obj) {
					row.addCell(new sap.m.Text({
						text: obj[k]
					}));
				}

				return row;
			});
		},

		/* On click of Justification Link/Edit Button - edit/view justification */
		onJustificationPressed: function(oEvent) {
			this.selectedPath = oEvent.getSource().getBindingContext("local").getPath();
			var justificationData = {
				"Justification": this.getOwnerComponent().getModel("local").getProperty(this.selectedPath).Justification,
				"IsJustificationEditable": this.getOwnerComponent().getModel("local").getProperty(this.selectedPath).IsJustificationEditable
			};
			this.getOwnerComponent().getModel("local").setProperty("/JustificationSet", justificationData);
			this.justificationDialog = sap.ui.xmlfragment("ZHR_PROM_TOOL.view.fragments.Justification", this);
			this.getView().addDependent(this.justificationDialog);
			this.justificationDialog.open();
			if(!this.justOriginal){
				this.justOriginal = justificationData.Justification;
			}
		},

		/* Close Justification Dialog Box */
		onCloseJustificationDialog: function() {
			this.getOwnerComponent().getModel("local").setProperty(this.selectedPath + "/Justification", this.getOwnerComponent().getModel(
				"local").getProperty("/JustificationSet/Justification"));
			this.justificationDialog.close();
		},

		/* On click of PDC COmment Link/Edit Button - Enter justification */
		onPdcCommentPressed: function(oEvent) {
			this.selectedPath = oEvent.getSource().getBindingContext("local").getPath();
			var pdcCommentData = {
				"PdcComment": this.getOwnerComponent().getModel("local").getProperty(this.selectedPath).PdcComment,
				"IsPdcCommentEditable": this.getOwnerComponent().getModel("local").getProperty(this.selectedPath).IsPdcCommentEditable
			};
			this.getOwnerComponent().getModel("local").setProperty("/PdcCommentSet", pdcCommentData);
			this.pdcCommentDialog = sap.ui.xmlfragment("ZHR_PROM_TOOL.view.fragments.PdcComment", this);
			this.getView().addDependent(this.pdcCommentDialog);
			this.pdcCommentDialog.open();
		},

		/* Close Pdc COmment Dialog Box */
		onClosePdcCommentDialog: function() {
			this.getOwnerComponent().getModel("local").setProperty(this.selectedPath + "/PdcComment", this.getOwnerComponent().getModel(
				"local").getProperty("/PdcCommentSet/PdcComment"));
			if (this.getOwnerComponent().getModel("local").getProperty("/action") === 'fpdc' || this.getOwnerComponent().getModel(
					"local").getProperty("/action") === 'mpdc') {
				this.savePDCChanges();
			}
			this.pdcCommentDialog.close();
		},

		formatPromotionList: function(list) {
			var newList = [];
			if (list.results) {
				for (var i = 0; i < list.results.length; i++) {
					var r = list.results[i];
					var newEntry = {
						AllowedActions: r.AllowedActions,
						Co: r.Co,
						Decision: r.Decision,
						Ename: r.Ename,
						HighManagerComment: r.HighManagerComment,
						IsDecisionEditable: r.IsDecisionEditable,
						IsDependent: r.IsDependent,
						IsException: r.IsException,
						IsJustificationEditable: r.IsJustificationEditable,
						IsPdcCommentEditable: r.IsPdcCommentEditable,
						IsPersgEq3: r.IsPersgEq3,
						JobCode: r.JobCode,
						LastPsgChangeDate: r.LastPsgChangeDate,
						Justification: r.Justification,
						Manager: r.Manager,
						MaxPsg: r.MaxPsg,
						PdcComment: r.PdcComment,
						Pernr: r.Pernr,
						PlannedPsg: r.PlannedPsg,
						Plans: r.Plans,
						PlansText: r.PlansText,
						PromotionListSet: [],
						Psg: r.Psg,
						Status: r.Status,
						Year: r.Year
					};
					if (r.PromotionListSet.results) {
						newEntry.PromotionListSet = this.formatPromotionList(r.PromotionListSet); //recursive call
					} else {
						newEntry.PromotionListSet = [];
					}
					newList.push(newEntry);
				}
			}
			return newList;
		},

		onActionPressed: function(oEvent) {
			var sAction = oEvent.getSource().data("decision");
			this.selectedActionPath = oEvent.getSource().getBindingContext("local").getPath();
			this.getOwnerComponent().getModel("local").setProperty("/sAction", sAction);
			this.getOwnerComponent().getModel("local").setProperty("/HMComment", "");
			this.commentDialog = sap.ui.xmlfragment("ZHR_PROM_TOOL.view.fragments.HMComment", this);
			this.getView().addDependent(this.commentDialog);
			this.commentDialog.open();
		},

		onCloseCommentDialog: function(oEvent) {
			var that = this;
			var commentSet = {
				"Manager": this.getOwnerComponent().getModel("local").getProperty(this.selectedActionPath).Pernr,
				"Year": this.getOwnerComponent().getModel("local").getProperty(this.selectedActionPath).Year,
				"ManagerName": this.getOwnerComponent().getModel("local").getProperty(this.selectedActionPath).Ename,
				"Status": this.getOwnerComponent().getModel("local").getProperty(this.selectedActionPath).Status,
				"HighManagerComment": this.getOwnerComponent().getModel("local").getProperty("/HMComment"),
				"Action": this.getOwnerComponent().getModel("local").getProperty("/sAction")
			};

			this.oBusy.open();
			this.mSrv.create("/ControlRecordSet", commentSet, {
				success: function() {

					var PromotionListSet = new Promise(function(resolve, reject) {
						that.mSrv.read("/PromotionListSet", {
							filters: [
								new Filter("Manager", "EQ", that.getOwnerComponent().getModel("local").getProperty("/commentSet").Manager),
								new Filter("Year", "EQ", that.getOwnerComponent().getModel("local").getProperty("/commentSet").Year)
							],
							urlParameters: {
								"$expand": "PromotionListSet"
							},
							success: function(data) {
								console.log("PromotionListSet", data);
								var resultSet = that.formatPromotionList(data);
								console.log("resultSet", resultSet);
								that.getOwnerComponent().getModel("local").setProperty("/PromotionListSet", resultSet);
								resolve();
							},
							error: function() {}
						});
					});
					that.oBusy.close();
					var sMessageSuccesText = this.oBundle.getText("MessageToast_SuccesText");
					MessageToast.show(sMessageSuccesText);
				}.bind(this),
				error: function(error) {
					that.oBusy.close();
					var sMessage = "";
					if (error.responseText) {
						var oError = JSON.parse(error.responseText);
					}
					if (oError && oError.error && oError.error.message && oError.error.message.value) {
						sMessage = oError.error.message.value;
					}
					if (oError && oError.error && oError.error.innererror && oError.error.innererror.errordetails && oError.error.innererror.errordetails
						.length) {
						sMessage = "";
						oError.error.innererror.errordetails.forEach(function(item) {
							sMessage = sMessage + item.message + "\n" + "\n";
						});
					}
					MessageBox.error(sMessage);
				}
			});
			this.commentDialog.close();
		},
		onSaveAsDraft: function(oEvent) {
			this.sActionDec = oEvent.getSource().data("decision");
			this.finalSubmit();
		}
		,
		/* On submit Press */
		
		onSubmit: function(oEvent) {
			var that = this;
			this.sActionDec = oEvent.getSource().data("decision");
			var locMdlSub = this.getOwnerComponent().getModel("local");
			if (locMdlSub.getProperty("/action") === 'manage') {
			//	var PromotionListSet = that.getOwnerComponent().getModel("local").getProperty("/PromotionListSet");
				var PromotionListSet = locMdlSub.getProperty("/PromotionListSet");
				if (PromotionListSet.length === 0)
					return;
			}
			else{
			//	var PdcListSet = that.getOwnerComponent().getModel("local").getProperty("/PdcListSet");
				var PdcListSet = locMdlSub.getProperty("/PdcListSet");
				if (PdcListSet.length === 0)
					return;	
				// for fpdc and mpdc
				if( locMdlSub.getProperty("/UserParamsSet").IsListShowNo === false)
				{
					MessageBox.error(this.oBundle.getText("empListSetting"));
					return;
				}	
			}
			MessageBox.confirm(this.oBundle.getText("noEditAllowed"), {
    			title: this.oBundle.getText("finalConfirm"),                                    // default
				onClose: function(sButton) {
					if(sButton === sap.m.MessageBox.Action.OK ){
						this.finalSubmit();
					}
			    }.bind(this),                                        // default
			    actions: [ sap.m.MessageBox.Action.OK,
			               sap.m.MessageBox.Action.CANCEL ],         // default
			    emphasizedAction: sap.m.MessageBox.Action.OK,        // default
			    initialFocus: null,                                  // default
			    textDirection: sap.ui.core.TextDirection.Inherit     // default
			});
			
		},	
		finalSubmit: function(){
			// Original event parame is present in calling method
			var sAction = this.sActionDec;//oEvent.getSource().data("decision");
			var that = this;
			if (this.getOwnerComponent().getModel("local").getProperty("/action") === 'manage') {
				var PromotionListSet = that.getOwnerComponent().getModel("local").getProperty("/PromotionListSet").map(object => {
					delete object['PromotionListSet'];
					return object;
				});
				var controlRecordSetData = {
					"Manager": this.getOwnerComponent().getModel("local").getProperty("/commentSet").Manager,
					"Year": this.getOwnerComponent().getModel("local").getProperty("/commentSet").Year,
					"ManagerName": this.getOwnerComponent().getModel("local").getProperty("/commentSet").ManagerName,
					"Status": this.getOwnerComponent().getModel("local").getProperty("/commentSet").Status,
					"HighManagerComment": this.getOwnerComponent().getModel("local").getProperty("/commentSet").HighManagerComment,
					"Action": sAction,
					"PromotionListSet": PromotionListSet
				};
				this.oBusy.open();
				this.mSrv.create("/ControlRecordSet", controlRecordSetData, {
					success: function() {
						var ControlRecordSet = new Promise(function(resolve, reject) {
							that.mSrv.read("/ControlRecordSet", {
								success: function(data) {
									console.log("ControlRecordSet", data.results);
									var obj = data.results.find(o => o.Manager === that.getOwnerComponent().getModel("local").getProperty("/commentSet").Manager &&
										o.Year === that.getOwnerComponent().getModel("local").getProperty("/commentSet").Year)
									that.getOwnerComponent().getModel("local").setProperty("/ControlRecordSet", data.results);
									that.getOwnerComponent().getModel("local").setProperty("/commentSet", obj);
									that.getOwnerComponent().getModel("local").setProperty("/Status", obj.Status);
									that.getOwnerComponent().getModel("local").setProperty("/HighManagerComment", obj.HighManagerComment);
									resolve();
								},
								error: function() {}
							});
						});

						that.oBusy.close();
						var sMessageSuccesText = this.oBundle.getText("MessageToast_SuccesText");
						MessageToast.show(sMessageSuccesText);
					}.bind(this),
					error: function(error) {
						that.oBusy.close();
						var sMessage = "";
						if (error.responseText) {
							var oError = JSON.parse(error.responseText);
						}
						if (oError && oError.error && oError.error.message && oError.error.message.value) {
							sMessage = oError.error.message.value;
						}
						if (oError && oError.error && oError.error.innererror && oError.error.innererror.errordetails && oError.error.innererror.errordetails
							.length) {
							sMessage = "";
							oError.error.innererror.errordetails.forEach(function(item) {
								sMessage = sMessage + item.message + "\n" + "\n";
							});
						}
						MessageBox.error(sMessage);
					}
				});

				this.oBusy.open();
				var PromotionListSet = new Promise(function(resolve, reject) {
					that.mSrv.read("/PromotionListSet", {
						filters: [
							new Filter("Manager", "EQ", that.getOwnerComponent().getModel("local").getProperty("/commentSet").Manager),
							new Filter("Year", "EQ", that.getOwnerComponent().getModel("local").getProperty("/commentSet").Year)
						],
						urlParameters: {
							"$expand": "PromotionListSet"
						},
						success: function(data) {
							console.log("PromotionListSet", data);
							var resultSet = that.formatPromotionList(data);
							console.log("resultSet", resultSet);
							that.getOwnerComponent().getModel("local").setProperty("/PromotionListSet", resultSet);
							resolve();
						},
						error: function() {}
					});
				});
				Promise.all([PromotionListSet]).then(function() {
					that.oBusy.close();
				});
			} else if (this.getOwnerComponent().getModel("local").getProperty("/action") === 'fpdc' || this.getOwnerComponent().getModel(
					"local").getProperty("/action") === 'mpdc') {
				if(this.getOwnerComponent().getModel("local").getProperty("/action") === 'fpdc')
				{	var pdcType = 'F'	}
				else if(this.getOwnerComponent().getModel("local").getProperty("/action") === 'mpdc')
				{ pdcType = 'M'};
						
				var PdcListSet = that.getOwnerComponent().getModel("local").getProperty("/PdcListSet").map(object => {
					delete object['PdcListSet'];
					object['PdcType'] = pdcType;
					return object;
				});
				var pdcListSetData = {
					"PdcListSet": PdcListSet
				};

				this.oBusy.open();
				this.mSrv.create("/PdcListSet", pdcListSetData, {
					success: function() {
						var PdcListSet = new Promise(function(resolve, reject) {
							that.mSrv.read("/PdcListSet", {
								filters: [
									/*	new Filter("Orgeh", "EQ", '10100025'),
										new Filter("Year", "EQ", '2022'),
										new Filter("PdcType", "EQ", 'F')*/
									new Filter("Orgeh", "EQ", that.getOwnerComponent().getModel("local").getProperty(
										that.pdcSelectedItem).Orgeh),
									new Filter("Year", "EQ", that.getOwnerComponent().getModel("local").getProperty(
										that.pdcSelectedItem).Year),
									new Filter("PdcType", "EQ", that.getOwnerComponent().getModel("local").getProperty("/PdcType"))
								],
								success: function(data) {
									console.log("PdcListSet", data.results);
									that.getOwnerComponent().getModel("local").setProperty("/PdcListSet", data.results);
									resolve();
								},
								error: function() {}
							});
						});

						that.getOwnerComponent().getModel("local").setProperty("/globalFilter", '');
						that.oBusy.close();
						var sMessageSuccesText = this.oBundle.getText("MessageToast_SuccesText");
						MessageToast.show(sMessageSuccesText);
					}.bind(this),
					error: function(error) {
						that.oBusy.close();
						var sMessage = "";
						if (error.responseText) {
							var oError = JSON.parse(error.responseText);
						}
						if (oError && oError.error && oError.error.message && oError.error.message.value) {
							sMessage = oError.error.message.value;
						}
						if (oError && oError.error && oError.error.innererror && oError.error.innererror.errordetails && oError.error.innererror.errordetails
							.length) {
							sMessage = "";
							oError.error.innererror.errordetails.forEach(function(item) {
								sMessage = sMessage + item.message + "\n" + "\n";
							});
						}
						MessageBox.error(sMessage);
					}
				});
			}	
			},//final
	

		/* get number of promotions/non promotions for the direct employee of manager */
		calculateCurrentProm: function() {
			if (this.getOwnerComponent().getModel("local").getProperty("/action") === 'manage') {
				var totalWorkforce = this.getOwnerComponent().getModel("local").getProperty("/PromotionListSet").filter((obj) => !obj.IsPersgEq3).length,
					promotedWorkforce = this.getOwnerComponent().getModel("local").getProperty("/PromotionListSet").filter((obj) => obj.Decision ===
						'Y' && !obj.IsPersgEq3).length;
			} else {
				var totalWorkforce = this.getOwnerComponent().getModel("local").getProperty("/PdcListSet").filter((obj) => !obj.IsPersgEq3).length,
					promotedWorkforce = this.getOwnerComponent().getModel("local").getProperty("/PdcListSet").filter((obj) => obj.Decision ===
						'Y' && !obj.IsPersgEq3).length;
			}

			var currentPieChartSet = [{
				"Items": "Non Promotion",
				"Number": parseInt(totalWorkforce) - parseInt(promotedWorkforce)
			}, {
				"Items": "Promotion",
				"Number": parseInt(promotedWorkforce)
			}];
			console.log("currentPieChartSet", currentPieChartSet);
			return currentPieChartSet;
		},

		/* sum of number of promotions/non promotions for the direct employee of manager  and number of promotions/non promotions for the level 1 employees of manager */
		sumPieChartData: function(currentPieChartSet, pieChartSet) {
			var finalPieChartSet = [{
				"Items": pieChartSet[0].Items,
				"Number": parseInt(currentPieChartSet[0].Number) + parseInt(pieChartSet[0].Number)
			}, {
				"Items": pieChartSet[1].Items,
				"Number": parseInt(currentPieChartSet[1].Number) + parseInt(pieChartSet[1].Number)
			}];
			console.log("finalPieChartSet", finalPieChartSet);
			return finalPieChartSet;
		},

		/* Save as draft changes in decision and PDC Comment for fpdc & mpdc */
		savePDCChanges: function(oParam) {
			var that = this;
			var localMdlProperty = this.getOwnerComponent().getModel("local").getProperty(this.selectedPath);
			var pdcChangesSetData = {
				"d": {
					"results": {
						Pernr: localMdlProperty.Pernr,
						Year: localMdlProperty.Year,
						Manager: localMdlProperty.Manager,
						Decision: localMdlProperty.Decision,
						PdcComment: localMdlProperty.PdcComment,
						IsDependent: localMdlProperty.IsDependent
					}
				}
			};
			if(oParam === "treeDependent"){
			/*	We need this only in case of higher manager(manger's manager)
				changing justification field*/
				if(localMdlProperty.Justification.length){
					pdcChangesSetData.d.results.Justification = localMdlProperty.Justification;
				}
			}
			this.oBusy.open();
			this.mSrv.create("/PromotionListSet", pdcChangesSetData, {
				success: function(data) {
					that.oBusy.close();
					var sMessageSuccesText = this.oBundle.getText("saveSuccess");
					MessageToast.show(sMessageSuccesText);
				}.bind(this),
				error: function(error) {
					that.oBusy.close();
					var sMessage = "";
					if (error.responseText) {
						var oError = JSON.parse(error.responseText);
					}
					if (oError && oError.error && oError.error.message && oError.error.message.value) {
						sMessage = oError.error.message.value;
					}
					if (oError && oError.error && oError.error.innererror && oError.error.innererror.errordetails && oError.error.innererror.errordetails
						.length) {
						sMessage = "";
						oError.error.innererror.errordetails.forEach(function(item) {
							sMessage = sMessage + item.message + "\n" + "\n";
						});
					}
					MessageBox.error(sMessage);
				}
			});
		},

		/* On Decision Change Functionality */
		onDecisionChange: function(oEvent) {
			if (oEvent.getSource().getSelectedKey() === 'N') { // If Decision changed to No, Clear Comment Field
				if (this.getOwnerComponent().getModel("local").getProperty("/action") === 'manage') {
					this.getOwnerComponent().getModel("local").setProperty(oEvent.getSource().getBindingContext("local").getPath() + "/Justification",
						"");
				} else if (this.getOwnerComponent().getModel("local").getProperty("/action") === 'fpdc' || this.getOwnerComponent().getModel(
						"local").getProperty("/action") === 'mpdc') {
					this.getOwnerComponent().getModel("local").setProperty(oEvent.getSource().getBindingContext("local").getPath() + "/PdcComment",
						"");
				}
			}

			this.getChartDetails(); // Get Pie Chart Details
			this.refreshPromoteByGradeTable();

			if (this.getOwnerComponent().getModel("local").getProperty("/action") === 'fpdc' || this.getOwnerComponent().getModel(
					"local").getProperty("/action") === 'mpdc') {
				this.selectedPath = oEvent.getSource().getBindingContext("local").getPath();
				this.savePDCChanges();
			}
			if (this.getOwnerComponent().getModel("local").getProperty("/action") === 'manage'){
					this.selectedPath = oEvent.getSource().getBindingContext("local").getPath();
					var isDependent = this.getOwnerComponent().getModel("local").getProperty(this.selectedPath).IsDependent;
					if(isDependent)
						this.savePDCChanges('treeDependent');
			}
		},

		getChartDetails: function() {
			var that = this;

			if (this.getOwnerComponent().getModel("local").getProperty("/action") === 'manage') {
				var urlParameters = {
					"Pyear": that.getOwnerComponent().getModel("local").getProperty("/commentSet").Year,
					"Pmngr": that.getOwnerComponent().getModel("local").getProperty("/commentSet").Manager
				};
			} else {
				var urlParameters = {
					"Pyear": that.getOwnerComponent().getModel("local").getProperty(that.pdcSelectedItem).Year,
					"Pmngr": that.getOwnerComponent().getModel("local").getProperty(that.pdcSelectedItem).Manager,
					"Orgeh": that.getOwnerComponent().getModel("local").getProperty(that.pdcSelectedItem).Orgeh,
					/*"Pyear": '2022',
					"Pmngr": '00001407',
					"Orgeh": '10100025',*/
					"PdcType": that.getOwnerComponent().getModel("local").getProperty("/PdcType")
				};
			}

			var PieChartSet = new Promise(function(resolve, reject) {
				that.mSrv.read("/PieChartSet", {
					urlParameters: urlParameters,
					success: function(data) {
						var currentPieChartSet = that.calculateCurrentProm();
						var finalPieChartSet = that.sumPieChartData(currentPieChartSet, data.results);
						var totalWorkforce = parseInt(finalPieChartSet[0].Number) + parseInt(finalPieChartSet[1].Number);
						var promPercentage = parseFloat(parseFloat((parseInt(finalPieChartSet[1].Number) / parseInt(totalWorkforce)) * 100).toFixed(
							1));
						that.getOwnerComponent().getModel("local").setProperty("/promPercentage", promPercentage);
						that.getOwnerComponent().getModel("local").setProperty("/totalWorkforce", totalWorkforce);
						that.getOwnerComponent().getModel("local").setProperty("/PieChartSet", finalPieChartSet);
						that.getOwnerComponent().getModel("local").refresh();
						resolve();
					},
					error: function() {}
				});
			});
			/*	Promise.all([PieChartSet]).then(function() {
					that.oBusy.close();
				});*/
		},

		onViewChart: function(oEvent) {
			var that = this;
			this.oBusy.open();

			if (this.getOwnerComponent().getModel("local").getProperty("/action") === 'manage') {
				var urlParameters = {
					"Pyear": that.getOwnerComponent().getModel("local").getProperty("/commentSet").Year,
					"Pmngr": that.getOwnerComponent().getModel("local").getProperty("/commentSet").Manager
				};
			} else {
				var urlParameters = {
					"Pyear": that.getOwnerComponent().getModel("local").getProperty(that.pdcSelectedItem).Year,
					"Pmngr": that.getOwnerComponent().getModel("local").getProperty(that.pdcSelectedItem).Manager,
					"Orgeh": that.getOwnerComponent().getModel("local").getProperty(that.pdcSelectedItem).Orgeh,
					"PdcType": that.getOwnerComponent().getModel("local").getProperty("/PdcType")
				};
			}
			that.oBusy.open();
			var PieChartSet = new Promise(function(resolve, reject) {
				that.mSrv.read("/PieChartSet", {
					urlParameters: urlParameters,
					success: function(data) {
						var currentPieChartSet = that.calculateCurrentProm();
						var finalPieChartSet = that.sumPieChartData(currentPieChartSet, data.results);
						var totalWorkforce = parseInt(finalPieChartSet[0].Number) + parseInt(finalPieChartSet[1].Number);
						that.getOwnerComponent().getModel("local").setProperty("/totalWorkforce", totalWorkforce);
						that.getOwnerComponent().getModel("local").setProperty("/PieChartSet", finalPieChartSet);
						that.chartDialog = sap.ui.xmlfragment("ZHR_PROM_TOOL.view.fragments.PromotionChart", that);
						that.getView().addDependent(that.chartDialog);
						that.chartDialog.open();
						resolve();
					},
					error: function() {}
				});
			});
			Promise.all([PieChartSet]).then(function() {
				that.oBusy.close();
			});
		},

		/* Close Chart Dialog Box */
		onCloseChartDialog: function() {
			this.chartDialog.close();
		},

		/* Open Export Dialog Box */
		onOpenExportDialog: function() {
			if (this.getOwnerComponent().getModel("local").getProperty("/action") === 'manage') {
				this.getOwnerComponent().getModel("local").setProperty("/IsB2B", false);
				this.exportDialog = sap.ui.xmlfragment("ZHR_PROM_TOOL.view.fragments.ExportExcel", this);
				this.getView().addDependent(this.exportDialog);
				this.exportDialog.open();
			} else {
				this.onExportToExcel();
			}
		},

		/* Close Export Dialog Box */
		onCloseExportDialog: function() {
			this.exportDialog.close();
		},

		/* Export Excel Functionality */
		onExportToExcel: function() {
			if (this.getOwnerComponent().getModel("local").getProperty("/action") === 'manage') {
				var Year = this.getOwnerComponent().getModel("local").getProperty("/commentSet").Year,
					Manager = this.getOwnerComponent().getModel("local").getProperty("/commentSet").Manager,
					IsB2B = this.getOwnerComponent().getModel("local").getProperty("/IsB2B"),
					Orgeh = '';
			} else if (this.getOwnerComponent().getModel("local").getProperty("/action") === 'fpdc' || this.getOwnerComponent().getModel(
					"local").getProperty("/action") === 'mpdc') {
				var Year = this.getOwnerComponent().getModel("local").getProperty(this.pdcSelectedItem).Year,
					IsB2B = this.getOwnerComponent().getModel("local").getProperty("/UserParamsSet/IsReportB2B");
				if (this.getOwnerComponent().getModel("local").getProperty("/UserParamsSet/IsReportManager")) {
					var Manager = this.getOwnerComponent().getModel("local").getProperty(this.pdcSelectedItem).Manager,
						Orgeh = '';
				} else {
					var Manager = '',
						Orgeh = this.getOwnerComponent().getModel("local").getProperty(this.pdcSelectedItem).Orgeh;
				}
			}
			sap.m.URLHelper.redirect(
				"/sap/opu/odata/sap/ZESS028_PROMOTION_TOOL_SRV/ReportXLSXSet(Year='" + Year + "',Manager='" + Manager +
				"',Orgeh='" + Orgeh + "',IsB2B=" + IsB2B + ")/$value", true);
		},

		handlePdcSort: function(oEvent) {
			var oCurrentColumn = oEvent.getParameter("column");
			var sOrder = oEvent.getParameter("sortOrder");

			oEvent.preventDefault();

			var oSorter = new Sorter(oCurrentColumn.getSortProperty(), sOrder === SortOrder.Descending);

			if (oSorter.sPath === 'Co') {
				//The date data in the JSON model is string based. For a proper sorting the compare function needs to be customized.
				oSorter.fnCompare = function(a, b) {
					a = parseFloat(a);
					b = parseFloat(b);

					if (a < b) {
						return -1;
					}
					if (a > b) {
						return 1;
					}
					if (a === b) {
						return 0;
					}
				};
			}
			this.getView().byId("idPdcPromotionsTable").getBinding().sort(oSorter);
		},

		onUserSettingsPress: function(oEvent) {
			this.userSettingsDialog = sap.ui.xmlfragment("ZHR_PROM_TOOL.view.fragments.UserSettings", this);
			this.getView().addDependent(this.userSettingsDialog);
			this.userSettingsDialog.open();
		},

		onSubmitUserSettings: function() {
			var that = this,
				userParamsSetData = {
					"d": this.getOwnerComponent().getModel("local").getProperty("/UserParamsSet")
				};
			this.oBusy.open();
			this.mSrv.create("/UserParamsSet", userParamsSetData, {
				success: function(data) {
					console.log("UserParamsSetF", data);
					that.getOwnerComponent().getModel("local").setProperty("/UserParamsSet", data);

					var PdcListSet = new Promise(function(resolve, reject) {
						that.mSrv.read("/PdcListSet", {
							filters: [
								new Filter("Manager", "EQ", that.getOwnerComponent().getModel("local").getProperty(
									that.pdcSelectedItem).Manager),
								new Filter("Orgeh", "EQ", that.getOwnerComponent().getModel("local").getProperty(
									that.pdcSelectedItem).Orgeh),
								new Filter("Year", "EQ", that.getOwnerComponent().getModel("local").getProperty(
									that.pdcSelectedItem).Year),
								new Filter("PdcType", "EQ", that.getOwnerComponent().getModel("local").getProperty("/PdcType"))
							],
							success: function(data) {
								that.oBusy.open();
								console.log("PdcListSet", data);
								that.getOwnerComponent().getModel("local").setProperty("/PdcListSet", data.results);
								that.getPromotionByGradeData(); // Load data for Promotion by Grade Table
								that.getChartDetails(); // Get Pie chart details
								that.oBusy.close();
								that.userSettingsDialog.close();
								resolve();
							},
							error: function() {}
						});
					});
				}.bind(this),
				error: function(error) {
					that.oBusy.close();
					var sMessage = "";
					if (error.responseText) {
						var oError = JSON.parse(error.responseText);
					}
					if (oError && oError.error && oError.error.message && oError.error.message.value) {
						sMessage = oError.error.message.value;
					}
					if (oError && oError.error && oError.error.innererror && oError.error.innererror.errordetails && oError.error.innererror.errordetails
						.length) {
						sMessage = "";
						oError.error.innererror.errordetails.forEach(function(item) {
							sMessage = sMessage + item.message + "\n" + "\n";
						});
					}
					MessageBox.error(sMessage);
					that.userSettingsDialog.close();
				}
			});
		},

		onUserSettingsDialog: function() {
			this.oBusy.open();
			var that = this,
				UserParamsSet = new Promise(function(resolve, reject) {
					that.mSrv.read("/UserParamsSet('" + that.getOwnerComponent().getModel("local").getProperty("/CurrentUserSet/Pernr") + "')", {
						success: function(data) {
							console.log("UserParamsSet", data);
							that.getOwnerComponent().getModel("local").setProperty("/UserParamsSet", data);
							resolve();
						},
						error: function() {}
					});
				});
			Promise.all([UserParamsSet]).then(function() {
				that.oBusy.close();
			});
			this.userSettingsDialog.close();
		},

		onManagerSelect: function(oEvent) {
			if (oEvent.getSource().getSelectedIndex() === 0) {
				this.getOwnerComponent().getModel("local").setProperty("/UserParamsSet/IsListB2B", false);
			}
		},

		onReportSelect: function(oEvent) {
			if (oEvent.getSource().getSelectedIndex() === 0) {
				this.getOwnerComponent().getModel("local").setProperty("/UserParamsSet/IsReportB2B", false);
			}
		},

		onPdcPromotionSelection: function() {
			if (sap.ui.getCore().byId("idPdcPromotionYearSel").getSelectedItem()) {
				this.getOwnerComponent().getModel("local").setProperty("/EnablePdcSelectionButton", true);
			}
		},

		onShowHidePdcTable: function(oEvent) {
			if (oEvent.getSource().getState()) {
				this.getView().byId("idPromotionByGrade").setVisible(false);
			} else {
				this.getView().byId("idPromotionByGrade").setVisible(true);
			}
		},

		onViewPromotionByDept: function() {
			var that = this;
			this.oBusy.open();
			var urlParameters = {
				"Pyear": that.getOwnerComponent().getModel("local").getProperty(that.pdcSelectedItem).Year,
				"Pmngr": that.getOwnerComponent().getModel("local").getProperty(that.pdcSelectedItem).Manager,
				"Orgeh": that.getOwnerComponent().getModel("local").getProperty(that.pdcSelectedItem).Orgeh,
				"PdcType": that.getOwnerComponent().getModel("local").getProperty("/PdcType")
			};
			var PromByDepSet = new Promise(function(resolve, reject) {
				that.mSrv.read("/PromByDepSet", {
					urlParameters: urlParameters,
					success: function(data) {
						console.log("PromByDepSet", data.results);
						that.getOwnerComponent().getModel("local").setProperty("/PromByDepSet", data.results);
						that.refreshPromotionByDeptTable();
						that.promByDeptDialog = sap.ui.xmlfragment("ZHR_PROM_TOOL.view.fragments.PromotionByDept", that);
						that.getView().addDependent(that.promByDeptDialog);
						that.promByDeptDialog.open();
						resolve();
					},
					error: function() {}
				});
			});
			Promise.all([PromByDepSet]).then(function() {
				that.oBusy.close();
			});

		},

		refreshPromotionByDeptTable: function() {
			var CurrentPromByDepSet = [],
				that = this,
				promotedWorkforce = 0,
				nonpromotedWorkforce = 0;

			this.getOwnerComponent().getModel("local").getProperty("/PdcListSet").forEach(function(item) {
				var i = CurrentPromByDepSet.findIndex(x => x.Orgeh === item.Orgeh);
				if (i <= -1) {
					promotedWorkforce = parseInt(that.getOwnerComponent().getModel("local").getProperty("/PdcListSet").filter((obj) => obj.Decision ===
						'Y' && obj.Orgeh === item.Orgeh && !obj.IsPersgEq3).length);
					nonpromotedWorkforce = parseInt(that.getOwnerComponent().getModel("local").getProperty("/PdcListSet").filter((obj) => obj.Decision ===
						'N' && obj.Orgeh === item.Orgeh && !obj.IsPersgEq3).length);
					if (promotedWorkforce > 0 || nonpromotedWorkforce > 0) {
						CurrentPromByDepSet.push({
							"Orgeh": item.Orgeh,
							"Orgtx": item.Orgtx,
							"YValue": promotedWorkforce,
							"NValue": nonpromotedWorkforce
						});
					}
				}
			});

			var PromByDepSet_temp = this.getOwnerComponent().getModel("local").getProperty("/PromByDepSet").concat(CurrentPromByDepSet);
			PromByDepSet_temp.sort(function(a, b) {
				return parseInt(a.Orgeh) - parseInt(b.Orgeh);
			});

			var PromByDepSet = [];
			PromByDepSet_temp.forEach(function(item) {
				var i = PromByDepSet.findIndex(x => x.Orgeh === item.Orgeh);
				if (i <= -1) {
					PromByDepSet.push({
						"Orgeh": item.Orgeh,
						"Orgtx": item.Orgtx,
						"YValue": item.YValue,
						"NValue": item.NValue
					});
				} else {
					PromByDepSet[i].YValue = parseInt(item.YValue) + parseInt(PromByDepSet[i].YValue);
					PromByDepSet[i].NValue = parseInt(item.NValue) + parseInt(PromByDepSet[i].NValue);
				}
			});

			PromByDepSet.forEach(object => {
				object.Total = parseInt(object.YValue) + parseInt(object.NValue);
				object.Percentage = parseFloat((parseInt(object.YValue) / (parseInt(object.YValue) + parseInt(object.NValue))) * 100).toFixed(2);
			});

			var TotalYes = 0,
				TotalNo = 0;
			PromByDepSet.forEach(object => {
				TotalYes += parseInt(object.YValue);
				TotalNo += parseInt(object.NValue);
			});

			that.getOwnerComponent().getModel("local").setProperty("/PromByDepSet_Final", PromByDepSet);
			that.getOwnerComponent().getModel("local").setProperty("/TotalYes", TotalYes);
			that.getOwnerComponent().getModel("local").setProperty("/TotalNo", TotalNo);
			that.getOwnerComponent().getModel("local").setProperty("/GrandTotal", (parseInt(TotalYes) + parseInt(TotalNo)));
			that.getOwnerComponent().getModel("local").setProperty("/GrandPercentage", parseFloat((parseInt(TotalYes) / (parseInt(TotalYes) +
				parseInt(
					TotalNo))) * 100).toFixed(2));
		},

		onClosePromByDeptDialog: function() {
			this.promByDeptDialog.close();
		},

		_applyFilter: function(oFilter) {
			// Get the table (last thing in the VBox) and apply the filter
			var oTable = this.getView().byId("idPdcPromotionsTable");

			oTable.getBinding("rows").filter(oFilter);
		},

		handleFacetFilterReset: function(oEvent) {
			var aFacetFilterLists = oEvent.getSource().getLists() ;

			for (var i = 0; i < aFacetFilterLists.length; i++) {
				aFacetFilterLists[i].setSelectedKeys();
			}

			this._applyFilter([]);
			//this.clearAllFilters();
		},

		handleListClose: function(oEvent) {
			// Get the Facet Filter lists and construct a (nested) filter for the binding
			var oFacetFilter = oEvent.getSource().getParent();

			this._filterModel(oFacetFilter);
		},

		handleConfirm: function (oEvent) {
			// Get the Facet Filter lists and construct a (nested) filter for the binding
			var oFacetFilter = oEvent.getSource();
			this._filterModel(oFacetFilter);
			//sap.m.MessageToast.show("Filter Fired");
		},

		_filterModel: function(oFacetFilter) {
			var mFacetFilterLists = oFacetFilter.getLists().filter(function(oList) {
				return oList.getSelectedItems().length;
			});

			if (mFacetFilterLists.length) {
				// Build the nested filter with ORs between the values of each group and
				// ANDs between each group
				var oFilter = new Filter(mFacetFilterLists.map(function(oList) {
					return new Filter(oList.getSelectedItems().map(function(oItem) {
						return new Filter(oList.getKey(), "EQ", oItem.getText());
					}), false);
				}), true);
				this._applyFilter(oFilter);
			} else {
				this._applyFilter([]);
			}
		}
		

	});
});