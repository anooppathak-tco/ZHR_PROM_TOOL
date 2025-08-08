sap.ui.define([], function() {
	"use strict";
	return {

		/* Format Image URL */
		_formatImageURL: function(s, m) {
			if (s && m && typeof m === "string") {
				var u = "",
					l = document.createElement("a"),
					e = function(S) {
						return S.replace(new RegExp("'", "g"), "%27");
					};
				l.href = m;
				u = (l.pathname.charAt(0) === "/") ? l.pathname : "/" + l.pathname;
				return e(u);
			}
			return "";
		},

		formatDate: function(oValue) {
			if (oValue !== null && oValue !== undefined && oValue !== "") {
				if (oValue === '0000-00-00') {
					return '';
				} else {
					var datePart = oValue.match(/\d+/g),
						year = datePart[0],
						month = datePart[1],
						day = datePart[2];

					return day + '.' + month + '.' + year;
				}
			}
		},
		submitVisible: function(oObjPDC,oObjPromo)
		{
			try {
			// whatever you're doing that might cause an error
				var iAction = this.getOwnerComponent().getModel("local").getProperty("/action");
				
			}
			catch (e) {
			    return true;
			}
			if(iAction === "manage"){
				if(typeof (oObjPromo) === "undefined" )
				{return false;}
				if(oObjPromo.length === 0){
					return false;}
				return true;	
			}
			else {
				if(typeof (oObjPDC) === "undefined"){
				return false; }
				if(oObjPDC.length === 0){
					return false;}
				return true;
			} 
		}
	};
});