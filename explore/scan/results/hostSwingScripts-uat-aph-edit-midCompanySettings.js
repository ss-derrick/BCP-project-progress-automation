var paymentOptionCounter = 0;
let imgTickHtml = "<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>";
let imgCrossHtml = "<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>";

function showIppSettingDetails(inputID, counter) {
	// console.log("updating bin selection for payment option [" + counter + "]");
	if($(inputID).is(":checked")) {
		// console.log("checkbox is checked");
		$('#ippSettingDetails' + counter).show();		
		
		// card type control
		var paymentOptionCardType=$("#paymentOption"+counter).find(".formInput_ct");
		var paymentOptionCardTypeCheckBox=$(paymentOptionCardType).find(".formCheckBox").find("#cardTypeCheckbox");		
		paymentOptionCardTypeCheckBox.each(function(index) {
			var opt = $(this);	
			
			if (opt.val() != "VISA" && opt.val() != "MASTERCARD" && opt.val() != "JCB"){
				opt.prop("disabled",true);
			}			
		});	
		
		// binranges control
		var binSelection=$("#binSelection"+counter);
		var binSelectionBinGroup=$(binSelection).find(".binGroup");
		var binElement=$(binSelectionBinGroup).find(".binElement");
		
		var binGroupIsOnUs=$(binElement).find("#isOnUsCard");
		
		binGroupIsOnUs.each(function(index) {
			var opt = $(this);
			//console.log("isOnUsCard "+$(this).parent().find("#binElementNumber").html()+" == "+opt.val());
			
			if(opt.val() != "true"){
				$(this).parent().find("#binCheckbox").attr("disabled",true);
			}
		});	
		
		
		
	} else {
		// console.log("checkbox is unchecked");
		$('#ippSettingDetails' + counter).hide();		
		$("#binSelection"+counter).find(".binGroup").find(".binElement").find("#binCheckbox").attr("disabled",false);
		$("#paymentOption"+counter).find(".formInput_ct").find(".formCheckBox").find("#cardTypeCheckbox").attr("disabled",false);
	}
	
	// resize scrollbox
	$('#scrollBox').css('height', $('#step1').height());
	
	
}

function tickAllBin(binContainerDivId) {
	console.log("tickAllBin");
	// console.log("ticking all visible bin checkboxes for payment option [" + binContainerDivId + "]");
	$('#' + binContainerDivId + ' input:checkbox').each(function() {
		if($(this).is(":visible")) {
			// console.log("found checkbox with label " + $(this).val());
			$(this).prop('checked', true);
		}
	});
}

function untickAllBin(binContainerDivId) {
	console.log("untickAllBin");
	// console.log("unticking all visible bin checkboxes for payment option [" + binContainerDivId + "]");
	$('#' + binContainerDivId + ' input:checkbox').each(function() {
		if($(this).is(":visible")) {
			// console.log("found checkbox with label " + $(this).val());
			$(this).prop('checked', false);
		}
	});
}

function createNewIppPlanOption(midCounter, incrementedCounter){	
	var newDiv = $('#ippPlanTemplate'+midCounter).clone();	
	newDiv.attr('id', 'ippPlanTemplate' + midCounter + '-' + incrementedCounter);
	
	var planCodeMapHidden = newDiv.find("#planCodeMap" + midCounter);
	planCodeMapHidden.val(incrementedCounter);
	
	var planCodeSpan = newDiv.find('#selectplanCode' + midCounter+'-0');
	planCodeSpan.attr("id", 'selectplanCode' + midCounter+'-' + incrementedCounter);
	
	var planCodeSelect = newDiv.find('#planCode' + midCounter+'-0');
	planCodeSelect.attr("id", 'planCode' + midCounter+'-' + incrementedCounter);
	planCodeSelect.attr("name", 'planCode' + midCounter+'-' + incrementedCounter);
	
	var planCodeStatusEnable = newDiv.find("#ippStatusEnable" + midCounter+"-0");
	planCodeStatusEnable.attr("name", "ippStatus" + midCounter + "-" + incrementedCounter );
	planCodeStatusEnable.attr("id", "ippStatusEnable" + midCounter + "-" + incrementedCounter );
	
	var planCodeStatusDisable = newDiv.find("#ippStatusDisable" + midCounter+"-0");
	planCodeStatusDisable.attr("name", "ippStatus" + midCounter + "-" + incrementedCounter );
	planCodeStatusDisable.attr("id", "ippStatusDisable" + midCounter + "-" + incrementedCounter );
	
	var ippPlanStatusDiv = newDiv.find("#ippPlanStatus" + midCounter+"-0");
	ippPlanStatusDiv.attr("id", "ippPlanStatus" + midCounter + "-" + incrementedCounter);
	ippPlanStatusDiv.show();
	
	var deleteIppIcon = newDiv.find("#removeIppPlan"+ midCounter+"-0");
	deleteIppIcon.attr("id","removeIppPlan" + midCounter + "-" + incrementedCounter);
	deleteIppIcon.css('display', 'inline');
	
	var planCodeError = newDiv.find('#planCodeError' + midCounter+'-0');
	planCodeError.attr("id", 'planCodeError' + midCounter+'-' + incrementedCounter);
	
	deleteIppIcon.on('click',function(e) {
		removeIppPlan(midCounter+'-'+incrementedCounter);
	});
	
	planCodeSelect.on('change',function(e) {
		document.getElementById("selectplanCode" + midCounter + "-" + incrementedCounter).innerHTML = document.getElementById('planCode' + midCounter+'-' + incrementedCounter).value;
		thisHideError("#planCodeError" + midCounter + "-"+incrementedCounter);
	});
	
	$('#ippPlansMarker'+midCounter).before(newDiv);
	$("#planTemplateCounter"+midCounter).val(incrementedCounter);
	
	//reinitialize dynamic select value
	document.getElementById("selectplanCode" + midCounter + "-" + incrementedCounter).innerHTML = document.getElementById('planCode' + midCounter+'-' + incrementedCounter).value;
}

function createNewIppPlanOptionForEditCompany(midCounter, incrementedCounter){	
	var newDiv = $('#ippPlanTemplate').clone();	
	newDiv.attr('id', 'ippPlanTemplate' + midCounter + '-' + incrementedCounter);
	newDiv.attr('class', 'ippPlanTemplate' + midCounter);
	
	var planCodeMapHidden = newDiv.find("#planCodeMap");
	planCodeMapHidden.attr("id", 'planCodeMap' + midCounter);
	planCodeMapHidden.attr("name", 'planCodeMap' + midCounter);
	planCodeMapHidden.val(incrementedCounter);
	
	var planCodeSpan = newDiv.find('#selectplanCode');
	planCodeSpan.attr("id", 'selectplanCode' + midCounter+'-' + incrementedCounter);
	
	var planCodeSelect = newDiv.find('#planCode');
	planCodeSelect.attr("id", 'planCode' + midCounter+'-' + incrementedCounter);
	planCodeSelect.attr("class", 'styled02 existingMidNewPlanCode');
	planCodeSelect.attr("name", 'planCode' + midCounter+'-' + incrementedCounter);
	
	var planCodeStatusEnable = newDiv.find("#ippStatusEnable");
	planCodeStatusEnable.attr("name", "ippStatus" + midCounter + "-" + incrementedCounter );
	planCodeStatusEnable.attr("id", "ippStatusEnable" + midCounter + "-" + incrementedCounter );
	
	var planCodeStatusDisable = newDiv.find("#ippStatusDisable");
	planCodeStatusDisable.attr("name", "ippStatus" + midCounter + "-" + incrementedCounter );
	planCodeStatusDisable.attr("id", "ippStatusDisable" + midCounter + "-" + incrementedCounter );
	
	var ippPlanStatusDiv = newDiv.find("#ippPlanStatus");
	ippPlanStatusDiv.attr("id", "ippPlanStatus" + midCounter + "-" + incrementedCounter);
	ippPlanStatusDiv.show();
	
	var deleteIppIcon = newDiv.find("#removeIppPlan");
	deleteIppIcon.attr("id","removeIppPlan" + midCounter + "-" + incrementedCounter);
	deleteIppIcon.css('display', 'inline');
	
	var planCodeError = newDiv.find('#planCodeError');
	planCodeError.attr("id", 'planCodeError' + midCounter+'-' + incrementedCounter);
	
	deleteIppIcon.on('click',function(e) {
		removeIppPlanForEditCompany(midCounter,incrementedCounter);
	});
	
	planCodeSelect.on('change',function(e) {
		document.getElementById("selectplanCode" + midCounter + "-" + incrementedCounter).innerHTML = document.getElementById('planCode' + midCounter+'-' + incrementedCounter).value;
		thisHideError("#planCodeError" + midCounter + "-"+incrementedCounter);
	});
	
	$('#ippPlansMarker'+midCounter).before(newDiv);
	$("#planTemplateCounter"+midCounter).val(incrementedCounter);
	
	//reinitialize dynamic select value
//	document.getElementById("selectplanCode" + midCounter + "-" + incrementedCounter).innerHTML = document.getElementById('planCode' + midCounter+'-' + incrementedCounter).value;
}

function createNewPaymentOption() {
	var counter = paymentOptionCounter;
	// clone the template
	var newDiv = $('#paymentOption').clone();
	// modify the clone
	newDiv.attr("id", "paymentOption" + counter);
	newDiv.find("#idmap").val(counter);
	// modify mid section
	var midInput = newDiv.find("#mid");
	var midErrorDiv = newDiv.find("#midError"); 
	midInput.attr("name", "mid" + counter);	
	midErrorDiv.attr("id", "mid" + counter + "Error");
	
	var spErrorDiv = newDiv.find("#serviceProviderError"); 
	
	var cvmError = newDiv.find("#initiCvmLimitError");
	cvmError.attr("id","cvmLimitError"+counter);
	
	var cvmErrorDup = newDiv.find("#initiCardSchemeDupError");
	cvmErrorDup.attr("id","cardSchemeDupError"+counter);
	cvmErrorDup.attr("name","cardSchemeDupError");
	
	var hostSwingPriority = newDiv.find("#hostSwingPriority");
	hostSwingPriority.attr("name", "hostSwingPriority" + counter);

	var hostSwingPriorityError = newDiv.find("#hostSwingPriorityError"); 
	hostSwingPriorityError.attr("id", "hostSwingPriority" + counter + "Error");
	
	hostSwingPriority.on('change',function(e) {
		// check format
		successValidateField($(this).val(), regex_hostSwingPriority, "#" + hostSwingPriorityError.attr("id"), error_hostSwingPriority);

		// check for duplicate in form and hide error if shown
		var allHostSwingInputs = $("#step1 [id^=paymentOption] #hostSwingPriority");
		var allHostSwingValues = [];
		
		for (var k = 0; k <= allHostSwingInputs.length; k++) {
			if (typeof allHostSwingInputs[k] != 'undefined') {
				allHostSwingValues.push(allHostSwingInputs[k].value);
			}
		}

		allHostSwingValues = allHostSwingValues.sort(); 
		var priorityDupes = [];
		for (var i = 0; i < allHostSwingValues.length - 1; i++) {
		    if (allHostSwingValues[i + 1] == allHostSwingValues[i]) {
		    	priorityDupes.push(allHostSwingValues[0]);
		    }
		}
		
		allHostSwingInputs.each(function(index) {
			if ($.inArray($(this).val(), priorityDupes) != -1) {
				// duplicate found
				$(this).next().find("span").html("Duplicate Host Swing Priority in form");
				$(this).next().show();
				var id = $(this).attr("name").match(/\d+/g).map(Number);
			} else {
				// hide duplicate error if shown
				$(this).next().hide();
				// re-validate input for format error
				var id = $(this).attr("name").match(/\d+/g).map(Number);
				successValidateField($(this).val(), regex_hostSwingPriority, "#hostSwingPriority" + id + "Error", error_hostSwingPriority);
			}
		});
	});

	midInput.on('change',function(e) {
		
		var isMbbAmex = isMbbAmexCardScheme(cardScheme, serviceProvider.val().toUpperCase());
		// check format
		if (isMbbAmex && $(this).val().length == 10) {
			successValidateField($(this).val(), regex_mid_mbb_amex, "#" + midErrorDiv.attr("id"), error_mid);
		} else {
			successValidateField($(this).val(), regex_mid, "#" + midErrorDiv.attr("id"), error_mid);
		}
		// check for duplicate in form and hide error if shown
		var allMidInputs = $("#step1 [id^=paymentOption] #mid");
		var allSPInputs = $("#step1 [id^=paymentOption] #serviceProvider");
		var allMidValues = [];
		
		for (var k = 0; k <= allMidInputs.length; k++) {
			if(typeof allMidInputs[k] != 'undefined'){
				allMidValues.push(allMidInputs[k].value + "|" + allSPInputs[k].value);
			}
		}

		allMidValues = allMidValues.sort(); 
		var midDupes = [];
		var spDupes = [];
		for (var i = 0; i < allMidValues.length - 1; i++) {
			var theMid = allMidValues[i].split('|');
		    if (allMidValues[i + 1] == allMidValues[i]) {
		    	midDupes.push(theMid[0]);
				spDupes.push(theMid[1]);
		    }
		}
		
		allMidInputs.each(function(index) {
			if($.inArray($(this).val(), midDupes) != -1) {
				// duplicate found
				$(this).next().find("span").html("Duplicate MID in form");
				$(this).next().show();
				var id = $(this).attr("name").match(/\d+/g).map(Number);
			} else {
				// hide duplicate error if shown
				$(this).next().hide();
				// re-validate input for format error
				// var id = $(this).attr("name").slice(-1);
				var id = $(this).attr("name").match(/\d+/g).map(Number);
				
				var isMbbAmex = isMbbAmexCardScheme(cardScheme, serviceProvider.val().toUpperCase());
				if (isMbbAmex) {
					successValidateField($(this).val(), regex_mid_mbb_amex, "#" + midErrorDiv.attr("id"), error_mid);
				} else {
					successValidateField($(this).val(), regex_mid, "#" + midErrorDiv.attr("id"), error_mid);
				}
			}
		});
		
		//var allServiceProviderInputs = $("#step1 [id^=paymentOption] #serviceProvider");
		//allServiceProviderInputs.each(function(index) {
		//	if($.inArray($(this).val(), spDupes) != -1) {
		//		// duplicate found
		//		$(this).next().find("span").html("Duplicate service provider in form");
		//		$(this).next().show();
		//	} else {
		//		// hide duplicate error if shown
		//		$(this).next().hide();
		//		// re-validate input for format error
		//		// var id = $(this).attr("name").slice(-1);
		//		var id = $(this).attr("name").match(/\d+/g).map(Number);
		//	}
		//});
		
		$('#scrollBox').css('height', $('#step1').height());
	});
		
	// change card scheme to multi select drop list
	var cardScheme = newDiv.find("#cardScheme");
	cardScheme.attr("name", "cardScheme"+counter);

	var serviceProvider = newDiv.find("#serviceProvider");
	serviceProvider.attr("name", "serviceProvider"+counter);

	var selectSerPer = newDiv.find("#selectserviceProvider");
	selectSerPer.attr("id", "selectserviceProvider"+counter);	

	var cvmBigLabel = newDiv.find("#cvmBigLabel");
	var serviceProviderDiv = newDiv.find("#serviceProviderError"); 
	serviceProviderDiv.attr("id", "serviceProvider" + counter + "Error");
	
	serviceProvider.on('change',function(e, params){ 
		var schemeCount = this.name;
		var lotNumber = schemeCount.split("serviceProvider");
		$("#selectserviceProvider"+lotNumber[1]).html(this[this.selectedIndex].innerHTML);
		//var allServiceProviderInputs = $("#step1 [id^=paymentOption] #serviceProvider");
		//var allServiceProviderValues = [];
		//allServiceProviderInputs.each(function(index) {
		//	if($(this).val()) {
		//		allServiceProviderValues.push($(this).val());
		//	}
		//});
		//allServiceProviderValues = allServiceProviderValues.sort(); 
		//var dupes = [];
		//for (var i = 0; i < allServiceProviderValues.length - 1; i++) {
		//    if (allServiceProviderValues[i + 1] == allServiceProviderValues[i]) {
		//    	dupes.push(allServiceProviderValues[i]);
		//    }
		//}
		//allServiceProviderInputs.each(function(index) {
		//	if($.inArray($(this).val(), dupes) != -1) {
		//		// duplicate found
		//		$(this).next().find("span").html("Duplicate service provider in form");
		//		$(this).next().show();
		//	} else {
		//		// hide duplicate error if shown
		//		$(this).next().hide();
		//		// re-validate input for format error
		//		// var id = $(this).attr("name").slice(-1);
		//		var id = $(this).attr("name").match(/\d+/g).map(Number);
		//	}
		//});
		
		var allMidInputs = $("#step1 [id^=paymentOption] #mid");
		var allSPInputs = $("#step1 [id^=paymentOption] #serviceProvider");
		var allMidValues = [];
		
		for (var k = 0; k <= allMidInputs.length; k++) {
			if(typeof allMidInputs[k] != 'undefined'){
				allMidValues.push(allMidInputs[k].value + "|" + allSPInputs[k].value);
			}
		}
	
		allMidValues = allMidValues.sort(); 
		var midDupes = [];
		var spDupes = [];
		for (var i = 0; i < allMidValues.length - 1; i++) {
			var theMid = allMidValues[i].split('|');
		    if (allMidValues[i + 1] == allMidValues[i]) {
		    	midDupes.push(theMid[0]);
				spDupes.push(theMid[1]);
		    }
		}
		
		allMidInputs.each(function(index) {
			if($.inArray($(this).val(), midDupes) != -1) {
				// duplicate found
				$(this).next().find("span").html("Duplicate MID in form");
				$(this).next().show();
				var id = $(this).attr("name").match(/\d+/g).map(Number);
			} else {
				// hide duplicate error if shown
				$(this).next().hide();
				// re-validate input for format error
				// var id = $(this).attr("name").slice(-1);
				var id = $(this).attr("name").match(/\d+/g).map(Number);
				successValidateField($(this).val(), regex_mid, "#mid" + id + "Error", error_mid);
				/*var isMbbAmex = isMbbAmexCardScheme(cardScheme, serviceProvider.val().toUpperCase());
				if (isMbbAmex && $(this).val().length == 10) {
					successValidateField($(this).val(), regex_mid_mbb_amex, "#" + midErrorDiv.attr("id"), error_mid);
				} else {
					successValidateField($(this).val(), regex_mid, "#" + midErrorDiv.attr("id"), error_mid);
				}*/
			}
		});
		
		$('#scrollBox').css('height', $('#step1').height());
		
		uncheckPaymentTypes();
		
		thisHideError("#midPaymentTypeError" + counter);
		
		updatePaymentTypeCheckBoxesProperties();
		
		cardSchemeSelection(cardScheme,false, serviceProvider.val());
	});
	
	cardScheme.chosen().on('change',function(e, params){
		
		var schemeCount = this.name;
		var lotNumber = schemeCount.split("cardScheme");
		
		for(var i = 0; i<=paymentOptionCounter; i++){
			thisHideError("#cardSchemeDupError"+i);
		}
			
		if(this.selectedOptions.length == 0){
			cvmBigLabel.hide();
			thisShowError("#midCardScheme"+ counter +"Error", "Please choose one card scheme");
			thisHideError("#cvmLimitError"+counter);
		}else{
			thisHideError("#midCardScheme"+ counter +"Error");			
		}
		//params.selected , params.deselected
		var initialVal = params.selected;
		var initialDeVal = params.deselected;
		
		if(typeof initialVal != "undefined")
		{
			var selectedValText = initialVal.split("_");
			var selectedVal = selectedValText[0] + "_" + selectedValText[1].replace(/\ /g, '_');
			var selectedValToDisplay = selectedValText[1];
			var selectedLimit = selectedValText[2];
		}
		
		if(typeof initialDeVal != "undefined")
		{
			var deselectedValText = initialDeVal.split("_");
			var deSelectedVal = deselectedValText[0] + "_" + deselectedValText[1].replace(/\ /g, '_');
		}
		
		
		//var selectedVal = params.selected;
		//var deSelectedVal = params.deselected;
		
		if(typeof selectedVal != "undefined"){
			var label = newDiv.find("#cvmSetting").clone();
			label.attr("id","cvmSetting"+lotNumber[1]+"_"+selectedVal);
			var cvmLabel = label.find("#cvmCardLabel");
			cvmLabel.attr("id","cvmCardLabel_"+selectedVal);
			var cvm = label.find("#cvmLimit");
			cvm.attr("id","cvmLimit"+lotNumber[1]+"_"+selectedVal);
			cvm.attr("name","cvmLimit_"+selectedVal);
			cvm.attr("value",selectedLimit);
			//cardScheme.attr("value",selectedLimit);
			
			cvmLabel.html(selectedValToDisplay);
			newDiv.find("#cvmMarker").before(label);
			
			cvm.on('change',function(e) {
								
				var cvmError = false;
				for(var t = 0 ; t < cardScheme.val().length ; t++){	
					
					var selValText = cardScheme.val()[t].split("_");
					var selectedValText = selValText[0] + "_" + selValText[1].replace(/\ /g, '_');		
							
					if(!successValidateField($("#cvmLimit"+lotNumber[1]+"_"+selectedValText).val(), regex_cvmLimit, "#cvmLimitError", error_cvmLimit)){
						cvmError = true;
						break;
					}
					$("#cvmLimit"+lotNumber[1]+"_"+selectedValText).attr("value",$("#cvmLimit"+lotNumber[1]+"_"+selectedValText).val());		
				}
				
				if(cvmError)
					thisShowError("#cvmLimitError"+lotNumber[1], error_cvmLimit);
				else						
					thisHideError("#cvmLimitError"+lotNumber[1]);
				
				$('#scrollBox').css('height', $('#step1').height());							
			});			
		}
		
		if(typeof deSelectedVal != "undefined"){
			
			var schemeCount = this.name;
			var lotNumber = schemeCount.split("cardScheme");
			
			//var midInput = newDiv.find("#mid");
			
			$("#cvmSetting"+lotNumber[1]+"_"+deSelectedVal).remove();
			var cvmError = false;
			
			if(cardScheme.val() != null){
				
				for(var t = 0 ; t < cardScheme.val().length ; t++){		
					var deselectValText = cardScheme.val()[t].split("_");
					var deSelectedValText = deselectValText[0] + "_" + deselectValText[1].replace(/\ /g, '_');	

					if(!successValidateField($("#cvmLimit"+lotNumber[1]+"_"+deSelectedValText).val(), regex_cvmLimit, "#cvmLimitError"+lotNumber[1], error_cvmLimit)){
						
						cvmError = true;
						break;
					}		
				}
			}			
				

			if(cvmError)
				thisShowError("#cvmLimitError"+lotNumber[1], error_cvmLimit);
			else						
				thisHideError("#cvmLimitError"+lotNumber[1]);
		}
		$('#scrollBox').css('height', $('#step1').height());
	});	
	var temp = newDiv.find("#cardScheme_chosen");
	temp.css('width', 314);
	var cardSchemeErrorDiv = newDiv.find("#midCardSchemeError");
	cardSchemeErrorDiv.attr("id", "midCardScheme"+counter+"Error");

	var cardSchemeString = newDiv.find("#cardSchemeString");
	cardSchemeString.attr("name","cardSchemeString"+counter);
	
	// remove payment option section
	if(counter == 0) {
		newDiv.find("#removePaymentOption").hide();
		newDiv.find("#midStatus").hide();
	} else {
		newDiv.find("#removePaymentOption").on('click',function(e) {
			removePaymentOption(counter);
		});
	}
	
	// enable card scheme
	/*var cardSchemeSetting = newDiv.find("#cardSchemeSetting");
	cardSchemeSetting.attr("id", "cardSchemeSetting" + counter);
	
	var midCardSchemeErrorDiv = newDiv.find("#midCardSchemeError");
	midCardSchemeErrorDiv.attr("id", "midCardSchemeError" + counter);
	
	var visaCheckbox = newDiv.find("#visaCheckbox");
	visaCheckbox.attr("name", "visaCheckbox" + counter);
	
	var mastercardCheckbox = newDiv.find("#mastercardCheckbox");
	mastercardCheckbox.attr("name", "mastercardCheckbox" + counter);
	
	var jcbCheckbox = newDiv.find("#jcbCheckbox");
	jcbCheckbox.attr("name", "jcbCheckbox" + counter);
	
	var amexCheckbox = newDiv.find("#amexCheckbox");
	amexCheckbox.attr("name", "amexCheckbox" + counter);
	
	var unionpayCheckbox = newDiv.find("#unionpayCheckbox");
	unionpayCheckbox.attr("name", "unionpayCheckbox" + counter);
	
	var dinersCheckbox = newDiv.find("#dinersCheckbox");
	dinersCheckbox.attr("name", "dinersCheckbox" + counter);
	
	visaCheckbox.on('change',function(e) {	thisHideError("#midCardSchemeError" + counter);	});
	mastercardCheckbox.on('change',function(e) {	thisHideError("#midCardSchemeError" + counter);	});
	jcbCheckbox.on('change',function(e) {	thisHideError("#midCardSchemeError" + counter);	});
	amexCheckbox.on('change',function(e) {	thisHideError("#midCardSchemeError" + counter);	});
	unionpayCheckbox.on('change',function(e) {	thisHideError("#midCardSchemeError" + counter);	});
	dinersCheckbox.on('change',function(e) {	thisHideError("#midCardSchemeError" + counter);	});*/
	
	

	
	
	// enable IPP section
	var ippSetting = newDiv.find("#ippSetting");
	ippSetting.attr("id", "ippSetting" + counter);
	
	var ippSetting = newDiv.find("#ippPlansMarker");
	ippSetting.attr("id", "ippPlansMarker" + counter);
	
	var ippMIDStatusEnable = newDiv.find("#midStatusEnable");
	ippMIDStatusEnable.attr("id", "midStatusEnable" + counter);
	ippMIDStatusEnable.attr("name", "midStatus" + counter);
	
	var ippMIDStatusDisable = newDiv.find("#midStatusDisable");
	ippMIDStatusDisable.attr("id", "midStatusDisable" + counter);
	ippMIDStatusDisable.attr("name", "midStatus" + counter);
	
	var preAuthTypeEnable = newDiv.find("#preAuthTypeEnable");
	preAuthTypeEnable.attr("id", "preAuthTypeEnable" + counter);
	preAuthTypeEnable.attr("name", "preAuthTypePass" + counter);
	
	var preAuthTypeDisable = newDiv.find("#preAuthTypeDisable");
	preAuthTypeDisable.attr("id", "preAuthTypeDisable" + counter);
	preAuthTypeDisable.attr("name", "preAuthTypePass" + counter);
	
	var ippCheckbox = newDiv.find("#ippCheckbox");
	ippCheckbox.attr("name", "ippCheckbox" + counter);

	var myDebitCheckbox = newDiv.find("#myDebitCheckbox");
	myDebitCheckbox.attr("name", "myDebitCheckbox" + counter);
	
	var cardSchemeSetting = newDiv.find("#cardSchemeSetting");
	cardSchemeSetting.attr("id", "cardSchemeSetting" + counter);
	
	var cvmSettingMain = newDiv.find("#cvmSettingMain");
	cardSchemeSetting.attr("id", "cvmSettingMain" + counter);
	
	var serviceProviderSetting = newDiv.find("#serviceProviderSetting");
	serviceProviderSetting.attr("id", "serviceProviderSetting" + counter);

	var hostSwingPrioritySetting = newDiv.find("#hostSwingPrioritySetting");
	hostSwingPrioritySetting.attr("id", "hostSwingPrioritySetting" + counter);
	
	var preAuthTypeSection = newDiv.find("#preAuthTypeSection");
	preAuthTypeSection.attr("id", "preAuthTypeSection" + counter);
	
	var retailCheckbox = newDiv.find("#retailCheckbox");
	retailCheckbox.attr("name", "retailCheckbox" + counter);
	
	var tpaCheckbox = newDiv.find("#tpaCheckbox");
	tpaCheckbox.attr("name", "tpaCheckbox" + counter);
	
	var cashOutCheckbox = newDiv.find("#cashOutCheckbox");
	cashOutCheckbox.attr("name", "cashOutCheckbox" + counter);
	
	var preAuthCheckbox = newDiv.find("#preAuthCheckbox");
	preAuthCheckbox.attr("name", "preAuthCheckbox" + counter);
	
	var memberCheckbox = newDiv.find("#memberCheckbox");
	memberCheckbox.attr("name", "memberCheckbox" + counter);

	var qrCheckbox = newDiv.find("#qrCheckbox");
	qrCheckbox.attr("name", "qrCheckbox" + counter);
	
	var amexCheckbox = newDiv.find("#amexCheckbox");
	amexCheckbox.attr("name", "amexCheckbox" + counter);
	
/*	var jcbCheckbox = newDiv.find("#jcbCheckbox");
	jcbCheckbox.attr("name", "jcbCheckbox" + counter);*/
	
/*	var upiCheckbox = newDiv.find("#upiCheckbox");
	upiCheckbox.attr("name", "upiCheckbox" + counter);*/
	
	var fasspayWalletCheckbox = newDiv.find("#fasspayWalletCheckbox");
	fasspayWalletCheckbox.attr("name", "fasspayWalletCheckbox" + counter);
	
	var fasspayWalletOption = newDiv.find("#fasspayWalletOption");
	fasspayWalletOption.attr("id", "fasspayWalletOption" + counter);
	fasspayWalletOption.hide();
	
	var fasspayQRCheckbox = newDiv.find("#fasspayQRCheckbox");
	fasspayQRCheckbox.attr("name", "fasspayQRCheckbox" + counter);
	
	var alipayQRCheckbox = newDiv.find("#alipayQRCheckbox");
	alipayQRCheckbox.attr("name", "alipayQRCheckbox" + counter);
	
	var boostQRCheckbox = newDiv.find("#boostQRCheckbox");
	boostQRCheckbox.attr("name", "boostQRCheckbox" + counter);
	
	var grabpayQRCheckbox = newDiv.find("#grabpayQRCheckbox");
	grabpayQRCheckbox.attr("name", "grabpayQRCheckbox" + counter);
	
	var maybankQRCheckbox = newDiv.find("#maybankQRCheckbox");
	maybankQRCheckbox.attr("name", "maybankQRCheckbox" + counter);
	
	var mcashQRCheckbox = newDiv.find("#mcashQRCheckbox");
	mcashQRCheckbox.attr("name", "mcashQRCheckbox" + counter);
	
//	var netspayQRCheckbox = newDiv.find("#netspayQRCheckbox");
//	netspayQRCheckbox.attr("name", "netspayQRCheckbox" + counter);
	
	var tngQRCheckbox = newDiv.find("#tngQRCheckbox");
	tngQRCheckbox.attr("name", "tngQRCheckbox" + counter);
	
	var unionpayQRCheckbox = newDiv.find("#unionpayQRCheckbox");
	unionpayQRCheckbox.attr("name", "unionpayQRCheckbox" + counter);
	
	var vcashQRCheckbox = newDiv.find("#vcashQRCheckbox");
	vcashQRCheckbox.attr("name", "vcashQRCheckbox" + counter);
	
	var shopeepayQRCheckbox = newDiv.find("#shopeepayQRCheckbox");
	shopeepayQRCheckbox.attr("name", "shopeepayQRCheckbox" + counter);
	
	var wechatpaymyQRCheckbox = newDiv.find("#wechatpaymyQRCheckbox");
	wechatpaymyQRCheckbox.attr("name", "wechatpaymyQRCheckbox" + counter);
	
	var wechatpaycnQRCheckbox = newDiv.find("#wechatpaycnQRCheckbox");
	wechatpaycnQRCheckbox.attr("name", "wechatpaycnQRCheckbox" + counter);
	
	var duitNowQRCheckbox = newDiv.find("#duitNowQRCheckbox");
	duitNowQRCheckbox.attr("name", "duitNowQRCheckbox" + counter);
	
	var ippPlanTemplate = newDiv.find("#ippPlanTemplate");
	ippPlanTemplate.attr("id", "ippPlanTemplate" + counter);
	
	var ippPlanTemplateCounter = newDiv.find("#planTemplateCounter");
	ippPlanTemplateCounter.attr("id", "planTemplateCounter" + counter);	
	
	var midPaymentTypeErrorDiv = newDiv.find("#midPaymentTypeError");
	midPaymentTypeErrorDiv.attr("id", "midPaymentTypeError" + counter);
	
	var firstIppCounter = ippPlanTemplateCounter.val();
	
	var ippPlanCode = newDiv.find("#planCode");
	ippPlanCode.attr("name", "planCode" + counter + "-" + firstIppCounter);
	ippPlanCode.attr("id", "planCode" + counter + "-" + firstIppCounter);
	
	var createIppPlanButton = newDiv.find("#createIppPlanButton");
	createIppPlanButton.attr("id", "createIppPlanButton" + counter);
	
	var planCodeSelect = newDiv.find("#selectplanCode");
	planCodeSelect.attr("name", "selectplanCode" + counter + "-" + firstIppCounter);
	planCodeSelect.attr("id", "selectplanCode" + counter + "-" + firstIppCounter);
	
	var planCodeStatusEnable = newDiv.find("#ippStatusEnable");
	planCodeStatusEnable.attr("name", "ippStatus" + counter + "-" + firstIppCounter );
	planCodeStatusEnable.attr("id", "ippStatusEnable" + counter + "-" + firstIppCounter );
	
	var planCodeStatusDisable = newDiv.find("#ippStatusDisable");
	planCodeStatusDisable.attr("name", "ippStatus" + counter + "-" + firstIppCounter );
	planCodeStatusDisable.attr("id", "ippStatusDisable" + counter + "-" + firstIppCounter );
	
	var ippPlanStatusDiv = newDiv.find("#ippPlanStatus");
	ippPlanStatusDiv.attr("id", "ippPlanStatus" + counter + "-" + firstIppCounter );
	ippPlanStatusDiv.hide();
	
	var deleteIppIcon = newDiv.find("#removeIppPlan");
	deleteIppIcon.attr("id","removeIppPlan" + counter + "-" + firstIppCounter);
	deleteIppIcon.hide();
	
	var planCodeMapHidden = newDiv.find("#planCodeMap");
	planCodeMapHidden.attr('name', 'planCodeMap'+counter);
	planCodeMapHidden.attr('id', 'planCodeMap'+counter);
	planCodeMapHidden.val("0");
	
	createIppPlanButton.on('click',function(e) {
		var currentCounter = $("#planTemplateCounter" + counter).val();
		var incrementedCounter = parseInt(currentCounter) + 1;
		createNewIppPlanOption(counter, incrementedCounter);
		$('#scrollBox').css('height', $('#step1').height());
	});
	
	ippPlanCode.on('change',function(e) {
		document.getElementById("selectplanCode" + counter + "-" + firstIppCounter).innerHTML = document.getElementById("planCode" + counter + "-" + firstIppCounter).value;
		thisHideError("#planCodeError" + counter + "-"+firstIppCounter);
	});
	
	var ippSettingDetails = newDiv.find("#ippSettingDetails");
	$(ippSettingDetails).hide();
	ippSettingDetails.attr("id", "ippSettingDetails" + counter);
	
	var ippPlanCodeErrorDiv = ippSettingDetails.find("#planCodeError");
	ippPlanCodeErrorDiv.attr("id","planCodeError" + + counter + "-" + firstIppCounter);
	
	ippCheckbox.on('change',function(e) {
	    $('#scrollBox').css('height', $('#step1').height());
		thisHideError("#midPaymentTypeError" + counter);		
		if(ippCheckbox.is(':checked')){
		    retailCheckbox.prop( "checked", false).prop( "disabled", true );
		    qrCheckbox.prop( "checked", false ).prop( "disabled", true );
		    fasspayWalletCheckbox.prop( "checked", false ).prop( "disabled", true );
		    memberCheckbox.prop( "checked", false ).prop( "disabled", true );
			amexCheckbox.prop( "checked", false ).prop( "disabled", true );
			//jcbCheckbox.prop( "checked", false ).prop( "disabled", true );
			//upiCheckbox.prop( "checked", false ).prop( "disabled", true );
		    cardSchemeSelection(cardScheme,true,serviceProvider.val());
		}else{
			if (serviceProvider.val().toUpperCase() === "ACS") {
			    retailCheckbox.prop( "disabled", false );
			    qrCheckbox.prop( "disabled", false );
			    memberCheckbox.prop( "disabled", false );
			    cardSchemeSelection(cardScheme,false, serviceProvider.val());
			}
			if (serviceProvider.val().toUpperCase() === "GP") {
			 retailCheckbox.prop( "disabled", false );
			}
		    //fasspayWalletCheckbox.prop( "disabled", false );
		}
		updateFacepayAvailability();
	});


	updatePaymentTypeCheckBoxesProperties();
	retailCheckbox.on('change',function(e) {
		thisHideError("#midPaymentTypeError" + counter);
		if (retailCheckbox.is(':checked')) {
			ippCheckbox.prop( "checked", false).prop( "disabled", true );
			cardSchemeSetting.show();
			cvmSettingMain.show();
			hostSwingPrioritySetting.show();
			preAuthTypeSection.hide();

			if (serviceProvider.val().toUpperCase() === "HLB") {
				retailCheckbox.prop("checked", true);
				myDebitCheckbox.prop("checked", false).prop("disabled", true);
				preAuthCheckbox.prop("checked", false).prop("disabled", true);

			} else if (serviceProvider.val().toUpperCase() === "AMB") {
			retailCheckbox.prop("checked", true);
			myDebitCheckbox.prop("checked", true);

			} else if (serviceProvider.val().toUpperCase() === "MBB") {
				retailCheckbox.prop("checked", true);
				amexCheckbox.prop("checked", false).prop( "disabled", true );
				upiCheckbox.prop("checked", false).prop( "disabled", true );

			}
		} else if (qrCheckbox.is(':checked')) {
			ippCheckbox.prop( "checked", false).prop( "disabled", true );
			cardSchemeSetting.hide();
			cvmSettingMain.hide();
			hostSwingPrioritySetting.hide();
			preAuthTypeSection.hide();
			hostSwingPriority.val("");
		} 
		else if (!retailCheckbox.is(':checked')) {
			hostSwingPrioritySetting.hide();
			preAuthTypeSection.hide();
			hostSwingPriority.val("");
			
			if (serviceProvider.val().toUpperCase() === "HLB") {
				myDebitCheckbox.prop("checked", false).prop("disabled", false);
				preAuthCheckbox.prop("checked", false).prop("disabled", false);
			} else if (serviceProvider.val().toUpperCase() === "GP") {
				ippCheckbox.prop( "checked", false).prop( "disabled", false );
			} else if (serviceProvider.val().toUpperCase() === "ACS") {
				ippCheckbox.prop( "checked", false).prop( "disabled", false );
			}else if (serviceProvider.val().toUpperCase() === "AMB") {
				retailCheckbox.prop("checked", false);
				myDebitCheckbox.prop("checked", false);
			} else if (serviceProvider.val().toUpperCase() === "MBB") {
				amexCheckbox.prop("checked", false).prop( "disabled", false );
				upiCheckbox.prop("checked", false).prop( "disabled", false );
			}
		}
	});
	
	amexCheckbox.on('change',function(e) {
		thisHideError("#midPaymentTypeError" + counter);
		if (amexCheckbox.is(':checked')) {
			retailCheckbox.prop("checked", false).prop( "disabled", true );
			//jcbCheckbox.prop("checked", false).prop( "disabled", true );
			//upiCheckbox.prop("checked", false).prop( "disabled", true );
		} else {
			retailCheckbox.prop("checked", false).prop( "disabled", false );
			//jcbCheckbox.prop("checked", false).prop( "disabled", false );
			//upiCheckbox.prop("checked", false).prop( "disabled", false );
		}
	});
	
/*	jcbCheckbox.on('change',function(e) {
		thisHideError("#midPaymentTypeError" + counter);
		if (jcbCheckbox.is(':checked')) {
			amexCheckbox.prop("checked", false).prop( "disabled", true );
		} else {
			if(upiCheckbox.is(':checked') || retailCheckbox.is(':checked')){
				amexCheckbox.prop("checked", false).prop( "disabled", true );				
			}else{
				amexCheckbox.prop("checked", false).prop( "disabled", false );
			}
		}
	});*/
	
/*	upiCheckbox.on('change',function(e) {
		thisHideError("#midPaymentTypeError" + counter);
		if (upiCheckbox.is(':checked')) {
			amexCheckbox.prop("checked", false).prop( "disabled", true );
			retailCheckbox.prop("checked", false).prop( "disabled", true );
		} else {
			amexCheckbox.prop("checked", false).prop( "disabled", false );
			retailCheckbox.prop("checked", false).prop( "disabled", false );			
			
	//		if(jcbCheckbox.is(':checked') || retailCheckbox.is(':checked')){
	//			amexCheckbox.prop("checked", false).prop( "disabled", true );				
	//		}else{
	//			amexCheckbox.prop("checked", false).prop( "disabled", false );
	//			retailCheckbox.prop("checked", false).prop( "disabled", false );
	//		}
		}
	});*/

	memberCheckbox.on('change',function(e) {
		thisHideError("#midPaymentTypeError" + counter);
		if (memberCheckbox.is(':checked')) {
			ippCheckbox.prop( "checked", false).prop( "disabled", true );
			retailCheckbox.prop("checked", false).prop( "disabled", true );
			qrCheckbox.prop("checked", false).prop( "disabled", true );
			cardSchemeSetting.hide();
			cvmSettingMain.hide();
		} else {
			ippCheckbox.prop( "checked", false).prop( "disabled", false );
			retailCheckbox.prop("checked", false).prop( "disabled", false );
			qrCheckbox.prop("checked", false).prop( "disabled", false );
			cardSchemeSetting.show();
			cvmSettingMain.show();
		}

		$('#scrollBox').css('height', $('#step1').height());
		updateFacepayAvailability();
	});

	myDebitCheckbox.on('change',function(e) {
		thisHideError("#midPaymentTypeError" + counter);
		if (!myDebitCheckbox.is(':checked')){
				if(serviceProvider.val().toUpperCase() === "AMB") {
				retailCheckbox.prop("checked", false);
				myDebitCheckbox.prop("checked", false);
				hostSwingPrioritySetting.hide();
				preAuthTypeSection.hide();
			}
			else if(serviceProvider.val().toUpperCase() === "HLB"){
				retailCheckbox.prop("checked", false).prop( "disabled", false );
				preAuthCheckbox.prop("checked", false).prop( "disabled", false );
			}
		}
		else if (myDebitCheckbox.is(':checked') && serviceProvider.val().toUpperCase() === "HLB") {
			myDebitCheckbox.prop("checked", true);
			retailCheckbox.prop("checked", false).prop( "disabled", true );
			preAuthCheckbox.prop("checked", false).prop( "disabled", true );
		}else if (myDebitCheckbox.is(':checked') && serviceProvider.val().toUpperCase() === "AMB") {
			retailCheckbox.prop("checked", true);
			myDebitCheckbox.prop("checked", true);
			hostSwingPrioritySetting.show();
			preAuthTypeSection.hide();
		}
	});
	
	preAuthCheckbox.on('change',function(e) {
		thisHideError("#midPaymentTypeError" + counter);
		if (!preAuthCheckbox.is(':checked')){
			preAuthTypeSection.hide();
				if(serviceProvider.val().toUpperCase() === "HLB"){
				retailCheckbox.prop("checked", false).prop( "disabled", false );
				myDebitCheckbox.prop("checked", false).prop( "disabled", false );
				
			}
		}
		else if (preAuthCheckbox.is(':checked') && serviceProvider.val().toUpperCase() === "HLB") {
			preAuthCheckbox.prop("checked", true);
			retailCheckbox.prop("checked", false).prop( "disabled", true );
			myDebitCheckbox.prop("checked", false).prop( "disabled", true );
			preAuthTypeSection.show();
		}
	});

	qrCheckbox.on('change',function(e) {
		thisHideError("#midPaymentTypeError" + counter);
		if (qrCheckbox.is(':checked')) {
			ippCheckbox.prop( "checked", false).prop( "disabled", true );
			if (retailCheckbox.is(':checked')) {
				cardSchemeSetting.show();
				cvmSettingMain.show();
			} else {
				cardSchemeSetting.hide();
				cvmSettingMain.hide();
			}
		} else {
			if (!retailCheckbox.is(':checked')) {
				ippCheckbox.prop( "checked", false).prop( "disabled", false );
			}
			cardSchemeSetting.show();
			cvmSettingMain.show();
		}
		updateFacepayAvailability();
	});

	fasspayWalletCheckbox.on('change',function(e) {
		thisHideError("#midPaymentTypeError" + counter);
		if (fasspayWalletCheckbox.is(':checked')) {
			fasspayWalletOption.show();
			// serviceProviderSetting.hide();
			cardSchemeSetting.hide();
			cvmSettingMain.hide();
		} else {
			fasspayWalletOption.hide();
			// serviceProviderSetting.show();
			cardSchemeSetting.show();
			cvmSettingMain.show();
			// Negate all the QR checkboxes
			uncheckFasspayWalletCheckBoxes();
		}
		$('#scrollBox').css('height', $('#step1').height());
	});

	fasspayQRCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	alipayQRCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	boostQRCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	grabpayQRCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	maybankQRCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	mcashQRCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	tngQRCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	unionpayQRCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	vcashQRCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	shopeepayQRCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	wechatpaymyQRCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	wechatpaycnQRCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	duitNowQRCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });

	tpaCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	cashOutCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	preAuthCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	
	amexCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
/*	jcbCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	upiCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });*/

	//MDR settings
	var retailMdrSetting = newDiv.find("#retailMdrSetting");
	retailMdrSetting.attr("id", "retailMdrSetting" + counter);
	retailMdrSetting.hide();
	//MDR settings
	
	newDiv.show().css("display","block");
	// append the clone after last element
	if(counter == 0) {
		$("#paymentOptionMarker").after(newDiv);
	} else {
		var c = counter - 1;
		// console.log("Searching Payment Option at [" + c + "]");
		// check whether the previous payment option still exist
		while($("#paymentOption" + c).length == 0 && c >= 0) {
			// console.log("Payment Option [" + c + "] was removed");
			// set the previous index lower
			c = c - 1;
		}
		if(c < 0) {
			// console.log("no payment option in the list, appending new payment option to (hidden)template");
			$("#paymentOptionMarker").after(newDiv);
		} else {
			// console.log("appending new payment option to index [" + c + "]");
			$("#paymentOption" + c).after(newDiv);
		}
	}
	// resize scrollbox
	$('#scrollBox').css('height', $('#step1').height());
	paymentOptionCounter = paymentOptionCounter + 1;
	
	function uncheckPaymentTypes() {
		ippCheckbox.prop("disabled", false).prop("checked", false);
		retailCheckbox.prop("disabled", false).prop("checked", false);
		myDebitCheckbox.prop("disabled", false).prop("checked", false);
		qrCheckbox.prop("disabled", false).prop("checked", false);
		memberCheckbox.prop("disabled", false).prop("checked", false);
		fasspayWalletCheckbox.prop("disabled", false).prop("checked", false);
		uncheckFasspayWalletCheckBoxes();
		fasspayWalletOption.hide();
		tpaCheckbox.prop("disabled", false).prop("checked", false);
		cashOutCheckbox.prop("disabled", false).prop("checked", false);
		preAuthCheckbox.prop("disabled", false).prop("checked", false);
		amexCheckbox.prop("disabled", false).prop("checked", false);
/*		jcbCheckbox.prop("disabled", false).prop("checked", false);
		upiCheckbox.prop("disabled", false).prop("checked", false);*/
		updateFacepayAvailability();
	}

	function updatePaymentTypeCheckBoxesProperties() {
		tpaCheckbox.prop("checked", false).prop("disabled", true);
		preAuthCheckbox.prop("checked", false).prop("disabled", true);
		cashOutCheckbox.prop("checked", false).prop("disabled", true);
		amexCheckbox.prop("checked", false).prop("disabled", true);
/*		jcbCheckbox.prop("checked", false).prop("disabled", true);
		upiCheckbox.prop("checked", false).prop("disabled", true);*/
		if (serviceProvider.val().toUpperCase() === "AMB") {
			ippCheckbox.prop("checked", false).prop("disabled", true);
			//retailCheckbox.prop("checked", true);
			//myDebitCheckbox.prop("checked", true);
			fasspayWalletCheckbox.prop("checked", false).prop("disabled", true);
			uncheckFasspayWalletCheckBoxes();
			memberCheckbox.prop("checked", false).prop("disabled", true);
			qrCheckbox.prop("checked", false).prop("disabled", true);
			cardSchemeSetting.show();
			cvmSettingMain.show();
		} else if (serviceProvider.val().toUpperCase() === "ACS") {
			myDebitCheckbox.prop("checked", false).prop("disabled", true);
			fasspayWalletCheckbox.prop("checked", false).prop("disabled", true); //over here
			uncheckFasspayWalletCheckBoxes();
			cardSchemeSetting.show();
			cvmSettingMain.show();
		} else if (serviceProvider.val().toUpperCase() === "HLB") {
			ippCheckbox.prop("checked", false).prop("disabled", true);
			fasspayWalletCheckbox.prop("checked", false).prop("disabled", true);
			preAuthCheckbox.prop("checked", false).prop("disabled", false);
			uncheckFasspayWalletCheckBoxes();
			qrCheckbox.prop("checked", false).prop("disabled", true);
			memberCheckbox.prop("checked", false).prop("disabled", true);
			cardSchemeSetting.show();
			cvmSettingMain.show();
		} else if (serviceProvider.val().toUpperCase() === "FP") {
			ippCheckbox.prop("checked", false).prop("disabled", true);
			retailCheckbox.prop("checked", false).prop("disabled", true);
			myDebitCheckbox.prop("checked", false).prop("disabled", true);
			qrCheckbox.prop("checked", false).prop("disabled", true);
			memberCheckbox.prop("checked", false).prop("disabled", true);
			cardSchemeSetting.show();
			cvmSettingMain.show();
		} else if (serviceProvider.val().toUpperCase() === "TPA") {
			ippCheckbox.prop("checked", false).prop("disabled", true);
			retailCheckbox.prop("checked", false).prop("disabled", true);
			myDebitCheckbox.prop("checked", false).prop("disabled", true);
			qrCheckbox.prop("checked", false).prop("disabled", true);
			memberCheckbox.prop("checked", false).prop("disabled", true);
			fasspayWalletCheckbox.prop("checked", false).prop("disabled", true);
			tpaCheckbox.prop("checked", false).prop("disabled", false);
			preAuthCheckbox.prop("checked", false).prop("disabled", false);
			cashOutCheckbox.prop("checked", false).prop("disabled", false);
			cardSchemeSetting.show();
			cvmSettingMain.show();
		} else if (serviceProvider.val().toUpperCase() === "GP") {
			myDebitCheckbox.prop("checked", false).prop("disabled", true);
			qrCheckbox.prop("checked", false).prop("disabled", true);
			memberCheckbox.prop("checked", false).prop("disabled", true);
			fasspayWalletCheckbox.prop("checked", false).prop("disabled", true);
			cardSchemeSetting.show();
			cvmSettingMain.show();
		} else if (serviceProvider.val().toUpperCase() === "MBB") {
			myDebitCheckbox.prop("checked", false).prop("disabled", true);
			ippCheckbox.prop("checked", false).prop("disabled", true);
			amexCheckbox.prop("checked", false).prop("disabled", false);
		/*	upiCheckbox.prop("checked", false).prop("disabled", false);*/
			fasspayWalletCheckbox.prop("checked", false).prop("disabled", true);
			uncheckFasspayWalletCheckBoxes();
			qrCheckbox.prop("checked", false).prop("disabled", true);
			memberCheckbox.prop("checked", false).prop("disabled", true);
			cardSchemeSetting.show();
			cvmSettingMain.show();
		} else if (serviceProvider.val().toUpperCase() === "UOB") {
			myDebitCheckbox.prop("checked", false).prop("disabled", true);
			ippCheckbox.prop("checked", false).prop("disabled", true);
			amexCheckbox.prop("checked", false).prop("disabled", true);
			//upiCheckbox.prop("checked", false).prop("disabled", true);
			fasspayWalletCheckbox.prop("checked", false).prop("disabled", true);
			uncheckFasspayWalletCheckBoxes();
			qrCheckbox.prop("checked", false).prop("disabled", true);
			memberCheckbox.prop("checked", false).prop("disabled", true);
			cardSchemeSetting.show();
			cvmSettingMain.show();
		} else if (serviceProvider.val().toUpperCase() === "CIMB") {
			// CIMB is Retail only - every other payment type stays disabled/unchecked
			myDebitCheckbox.prop("checked", false).prop("disabled", true);
			ippCheckbox.prop("checked", false).prop("disabled", true);
			amexCheckbox.prop("checked", false).prop("disabled", true);
			fasspayWalletCheckbox.prop("checked", false).prop("disabled", true);
			uncheckFasspayWalletCheckBoxes();
			qrCheckbox.prop("checked", false).prop("disabled", true);
			memberCheckbox.prop("checked", false).prop("disabled", true);
			cardSchemeSetting.show();
			cvmSettingMain.show();
		} else {
			uncheckPaymentTypes();
		}
		updateFacepayAvailability();
	}

	function uncheckFasspayWalletCheckBoxes() {
		// To untick all checkboxes in FasspayWallet
		fasspayQRCheckbox.prop("checked", false);
		alipayQRCheckbox.prop("checked", false);
		boostQRCheckbox.prop("checked", false);
		grabpayQRCheckbox.prop("checked", false);
		maybankQRCheckbox.prop("checked", false);
		mcashQRCheckbox.prop("checked", false);
		//netspayQRCheckbox.prop( "checked", false );
		tngQRCheckbox.prop("checked", false);
		unionpayQRCheckbox.prop("checked", false);
		vcashQRCheckbox.prop("checked", false);
		shopeepayQRCheckbox.prop("checked", false);
		wechatpaymyQRCheckbox.prop("checked", false);
		wechatpaycnQRCheckbox.prop("checked", false);
		duitNowQRCheckbox.prop("checked", false);
	}
}

function createNewPaymentOptionForEditCompany() {
	var counter = $('#editCompanyIdMap').val();
	// clone the template
	var newDiv = $('#paymentOption').clone();
	// modify the clone
	newDiv.attr("id", "paymentOption" + counter);
	newDiv.find("#idmap").val(counter);
	// modify mid section
	var midInput = newDiv.find("#mid");
	var midErrorDiv = newDiv.find("#midError"); 
	midInput.attr("name", "mid" + counter);
	
	midErrorDiv.attr("id", "mid" + counter + "Error");
	
	var cvmError = newDiv.find("#initiCvmLimitError");
	cvmError.attr("id","cvmLimitError"+counter);
	
	var serviceProvider = newDiv.find("#serviceProvider");
	var selectSerPer = newDiv.find("#selectserviceProvider");
	selectSerPer.attr("id", "selectserviceProvider"+counter);	
	
	serviceProvider.attr("name", "serviceProvider"+counter);	
	
	var serviceProviderDiv = newDiv.find("#serviceProviderError"); 
	serviceProviderDiv.attr("id", "serviceProvider" + counter + "Error");
	
	var cardSchemeDupError = newDiv.find("#initiCardSchemeDupError");
	cardSchemeDupError.attr("id","cardSchemeDupError"+counter);
	
	var preAuthType = newDiv.find("#preAuthType");
	preAuthType.attr("id", "preAuthType" + counter);

	var preAuthTypeSection = newDiv.find("#preAuthTypeSection");
	preAuthTypeSection.attr("id", "preAuthTypeSection" + counter);
	
	var preAuthTypeError = newDiv.find("#preAuthTypeError"); 
	preAuthTypeError.attr("id", "preAuthType" + counter + "Error");
	
	var hostSwingPriority = newDiv.find("#hostSwingPriority");
	hostSwingPriority.attr("name", "hostSwingPriority" + counter);

	var hostSwingPrioritySetting = newDiv.find("#hostSwingPrioritySetting");
	hostSwingPrioritySetting.attr("id", "hostSwingPrioritySetting" + counter);

	var hostSwingPriorityError = newDiv.find("#hostSwingPriorityError"); 
	hostSwingPriorityError.attr("id", "hostSwingPriority" + counter + "Error");
	
	hostSwingPriority.on('change',function(e) {
		// check format
		successValidateField($(this).val(), regex_hostSwingPriority, "#" + hostSwingPriorityError.attr("id"), error_hostSwingPriority);

		// check for duplicate in form and hide error if shown
		var allHostSwingInputs = $("#step1 [id^=paymentOption] #hostSwingPriority");
		var allHostSwingValues = [];
		
		for (var k = 0; k <= allHostSwingInputs.length; k++) {
			if (typeof allHostSwingInputs[k] != 'undefined') {
				allHostSwingValues.push(allHostSwingInputs[k].value);
			}
		}

		allHostSwingValues = allHostSwingValues.sort(); 
		var priorityDupes = [];
		for (var i = 0; i < allHostSwingValues.length - 1; i++) {
		    if (allHostSwingValues[i + 1] == allHostSwingValues[i]) {
		    	priorityDupes.push(allHostSwingValues[0]);
		    }
		}
		
		allHostSwingInputs.each(function(index) {
			if ($.inArray($(this).val(), priorityDupes) != -1) {
				// duplicate found
				$(this).next().find("span").html("Duplicate Host Swing Priority in form");
				$(this).next().show();
				var id = $(this).attr("name").match(/\d+/g).map(Number);
			} else {
				// hide duplicate error if shown
				$(this).next().hide();
				// re-validate input for format error
				// var id = $(this).attr("name").slice(-1);
				var id = $(this).attr("name").match(/\d+/g).map(Number);
				successValidateField($(this).val(), regex_hostSwingPriority, "#hostSwingPriority" + id + "Error", error_hostSwingPriority);
			}
		});
	});

	serviceProvider.on('change',function(e, params){ 
		var schemeCount = this.name;
		var lotNumber = schemeCount.split("serviceProvider");
		$("#selectserviceProvider"+lotNumber[1]).html(this[this.selectedIndex].innerHTML);
		
		var allMidInputs = $("#step1 [id^=paymentOption] #mid");
		var allSPInputs = $("#step1 [id^=paymentOption] #serviceProvider");
		var allMidValues = [];
		var exitingMidInputs = $("#step1 [id^=midPass]");
		var existingSPInputs = $("#step1 [id^=serviceProviderPass]");
		
		for (var j = 0; j < exitingMidInputs.length; j++) {
			allMidValues.push(exitingMidInputs[j].innerHTML + "|" + existingSPInputs[j].innerHTML);
		}
		
		for (var k = 0; k <= allMidInputs.length; k++) {
			if(typeof allMidInputs[k] != 'undefined'){
				allMidValues.push(allMidInputs[k].value + "|" + allSPInputs[k].value);
			}
		}
	
		allMidValues = allMidValues.sort(); 
		var midDupes = [];
		var spDupes = [];
		for (var i = 0; i < allMidValues.length - 1; i++) {
			var theMid = allMidValues[i].split('|');
		    if (allMidValues[i + 1] == allMidValues[i]) {
		    	midDupes.push(theMid[0]);
				spDupes.push(theMid[1]);
		    }
		}
		
		allMidInputs.each(function(index) {
			if($.inArray($(this).val(), midDupes) != -1) {
				// duplicate found
				$(this).next().find("span").html("Duplicate MID in form");
				$(this).next().show();
				var id = $(this).attr("name").match(/\d+/g).map(Number);
			} else {
				// hide duplicate error if shown
				$(this).next().hide();
				// re-validate input for format error
				// var id = $(this).attr("name").slice(-1);
				var id = $(this).attr("name").match(/\d+/g).map(Number);
				successValidateField($(this).val(), regex_mid, "#mid" + id + "Error", error_mid);

				var isMbbAmex = isMbbAmexCardScheme(cardScheme, serviceProvider.val().toUpperCase());
				if (isMbbAmex && $(this).val().length == 10) {
					successValidateField($(this).val(), regex_mid_mbb_amex, "#" + midErrorDiv.attr("id"), error_mid);
				} else {
					successValidateField($(this).val(), regex_mid, "#" + midErrorDiv.attr("id"), error_mid);
				}
			}
		});
		
		$('#scrollBox').css('height', $('#step1').height());
		
		uncheckPaymentTypes();
		
		thisHideError("#midPaymentTypeError" + counter);
		
		thisHideError("#serviceProvider" + counter +"Error");
		
		updatePaymentTypeCheckBoxesProperties();
		
		cardSchemeSelectionEdit(cardScheme,false, serviceProvider.val());
	});
	
	midInput.on('change',function(e) {
		thisHideError("#serviceProvider" + counter +"Error");
	
		var isMbbAmex = isMbbAmexCardScheme(cardScheme, serviceProvider.val().toUpperCase());
		// check format
		if (isMbbAmex) {
			successValidateField($(this).val(), regex_mid_mbb_amex, "#" + midErrorDiv.attr("id"), error_mid);
		} else {
			successValidateField($(this).val(), regex_mid, "#" + midErrorDiv.attr("id"), error_mid);
		}
		// check for duplicate in form and hide error if shown
		var allMidInputs = $("#step1 [id^=paymentOption] #mid");
		var allSPInputs = $("#step1 [id^=paymentOption] #serviceProvider");
		var allMidValues = [];
		var exitingMidInputs = $("#step1 [id^=midPass]");
		var existingSPInputs = $("#step1 [id^=serviceProviderPass]");
		
		for (var j = 0; j < exitingMidInputs.length; j++) {
			allMidValues.push(exitingMidInputs[j].innerHTML + "|" + existingSPInputs[j].innerHTML);
		}
		
		for (var k = 0; k <= allMidInputs.length; k++) {
			if(typeof allMidInputs[k] != 'undefined'){
				allMidValues.push(allMidInputs[k].value + "|" + allSPInputs[k].value);
			}
		}
		
		allMidValues = allMidValues.sort(); 
		var midDupes = [];
		var spDupes = [];
		for (var i = 0; i < allMidValues.length - 1; i++) {
			var theMid = allMidValues[i].split('|');
		    if (allMidValues[i + 1] == allMidValues[i]) {
		    	midDupes.push(theMid[0]);
				spDupes.push(theMid[1]);
		    }
		}
		
		allMidInputs.each(function(index) {
			if($.inArray($(this).val(), midDupes) != -1) {
				// duplicate found
				$(this).next().find("span").html("Duplicate MID in form");
				$(this).next().show();
				var id = $(this).attr("name").match(/\d+/g).map(Number);
			} else {
				// hide duplicate error if shown
				$(this).next().hide();
				// re-validate input for format error
				// var id = $(this).attr("name").slice(-1);
				var id = $(this).attr("name").match(/\d+/g).map(Number);
				
				var isMbbAmex = isMbbAmexCardScheme(cardScheme, serviceProvider.val().toUpperCase());
				if (isMbbAmex) {
					successValidateField($(this).val(), regex_mid_mbb_amex, "#" + midErrorDiv.attr("id"), error_mid);
				} else {
					successValidateField($(this).val(), regex_mid, "#" + midErrorDiv.attr("id"), error_mid);
				}
			}
		});
		
	});
	
	var cardScheme = newDiv.find("#cardScheme");
	var cvmBigLabel = newDiv.find("#cvmBigLabel");
	cardScheme.attr("name", "cardScheme"+counter);	
	cardScheme.chosen().on('change',function(e, params){
		
		for(var i = 0; i<=counter; i++){
			thisHideError("#cardSchemeDupError"+i);
		}
		
		if(this.selectedOptions.length == 0){
			cvmBigLabel.hide();
			thisShowError("#midCardScheme"+ counter +"Error", "Please choose one card scheme");
			thisHideError("#cvmLimitError");
		}else{
			thisHideError("#midCardScheme"+ counter +"Error");			
		}
		//params.selected , params.deselected
		var initialVal = params.selected;
		var initialDeVal = params.deselected;
		
		if(typeof initialVal != "undefined")
		{
			var selectedValText = initialVal.split("_");
			var selectedVal = selectedValText[0] + "_" + selectedValText[1].replace(/\ /g, '_');
			var selectedValToDisplay = selectedValText[1];
			var selectedLimit = selectedValText[2];
		}
		
		if(typeof initialDeVal != "undefined")
		{
			var deselectedValText = initialDeVal.split("_");
			var deSelectedVal = deselectedValText[0] + "_" + deselectedValText[1].replace(/\ /g, '_');
		}
		
		
		//var selectedVal = params.selected;
		//var deSelectedVal = params.deselected;
		
		if(typeof selectedVal != "undefined"){
			var label = newDiv.find("#cvmSetting").clone();
			label.attr("id","cvmSetting_"+selectedVal);
			var cvmLabel = label.find("#cvmCardLabel");
			cvmLabel.attr("id","cvmCardLabel_"+selectedVal);
			var cvm = label.find("#cvmLimit");
			cvm.attr("id","cvmLimit"+counter+"_"+selectedVal);
			cvm.attr("name","cvmLimit"+counter+"_"+selectedVal);
			cvm.attr("value",selectedLimit);
			//cardScheme.attr("value",selectedLimit);
			
			cvmLabel.html(selectedValToDisplay);
			newDiv.find("#cvmMarker").before(label);
			
			cvm.on('change',function(e) {
					
				var id = this.id;
				var beforeLotNumber = id.split("cvmLimit");
				var afterLotNumber = beforeLotNumber[1].split("_");
				
				var cvmError = false;
				for(var t = 0 ; t < cardScheme.val().length ; t++){	
					
					var selValText = cardScheme.val()[t].split("_");
					var selectedValText = selValText[0] + "_" + selValText[1].replace(/\ /g, '_');		
							
					if(!successValidateField($("#cvmLimit"+afterLotNumber[0]+"_"+selectedValText).val(), regex_cvmLimit, "#cvmLimitError", error_cvmLimit)){
						cvmError = true;
						break;
					}
					$("#cvmLimit"+afterLotNumber[0]+"_"+selectedValText).attr("value",$("#cvmLimit"+afterLotNumber[0]+"_"+selectedValText).val());		
				}
				
				
				if(cvmError)
					thisShowError("#cvmLimitError"+afterLotNumber[0], error_cvmLimit);
				else						
					thisHideError("#cvmLimitError"+afterLotNumber[0]);
				
				$('#scrollBox').css('height', $('#step1').height());							
			});			
		}
		
		if(typeof deSelectedVal != "undefined"){
			$("#cvmSetting_"+deSelectedVal).remove();
			var cvmError = false;
			
			if(cardScheme.val() != null){
				
				for(var t = 0 ; t < cardScheme.val().length ; t++){		
					var deselectValText = cardScheme.val()[t].split("_");
					var deSelectedValText = deselectValText[0] + "_" + deselectValText[1].replace(/\ /g, '_');	

					if(!successValidateField($("#cvmLimit_"+deSelectedValText).val(), regex_cvmLimit, "#cvmLimitError", error_cvmLimit)){
						
						cvmError = true;
						break;
					}		
				}
			}			
				

			if(cvmError)
				thisShowError("#cvmLimitError", error_cvmLimit);
			else						
				thisHideError("#cvmLimitError");
		}
		$('#scrollBox').css('height', $('#step1').height());
	});	
	var temp = newDiv.find("#cardScheme_chosen");
	temp.css('width', 314);
	var cardSchemeErrorDiv = newDiv.find("#midCardSchemeError");
	cardSchemeErrorDiv.attr("id", "midCardScheme"+counter+"Error");

	var cardSchemeString = newDiv.find("#cardSchemeString");
	cardSchemeString.attr("name","cardSchemeString"+counter);
	
	var dbaInput = newDiv.find("#dba");
	var dbaErrorDiv = newDiv.find("#dbaError"); 
	dbaInput.attr("name", "dba" + counter);
	dbaErrorDiv.attr("id", "dba" + counter + "Error");
	
	dbaInput.on('change',function(e) {
		successValidateField($(this).val(), regex_businessShortName, "#" + dbaErrorDiv.attr("id"), error_dba);
	});		
		
	/*// change card scheme to multi select drop list
	var cardScheme = newDiv.find("#cardScheme");
	cardScheme.attr("name", "cardScheme"+counter);	
	cardScheme.chosen();	
	var temp = newDiv.find("#cardScheme_chosen");
	temp.css('width', 300);
	var cardSchemeErrorDiv = newDiv.find("#midCardSchemeError");
	cardSchemeErrorDiv.attr("id", "midCardScheme"+counter+"Error");
	cardScheme.on('change', function() {
		if(this.selectedOptions.length == 0){
			thisShowError("#midCardScheme"+ counter +"Error", "Please choose one card scheme");
		}else{
			thisHideError("#midCardScheme"+ counter +"Error");			
		}		
  	});

	var cardSchemeString = newDiv.find("#cardSchemeString");
	cardSchemeString.attr("name","cardSchemeString"+counter);
	var cvmLimitString = newDiv.find("#cvmLimitString");
	cvmLimitString.attr("name","cvmLimitString"+counter);*/

	
	$('#scrollBox').css('height', $('#step1').height());
	
	// remove payment option section
	if(counter == 0) {
		newDiv.find("#removePaymentOption").hide();
		newDiv.find("#midStatus").hide();
	} else {
		newDiv.find("#removePaymentOption").on('click',function(e) {
			removePaymentOption(counter);
		});
	}
	
	// enable IPP section
	var ippSetting = newDiv.find("#ippSetting");
	ippSetting.attr("id", "ippSetting" + counter);
	
	var ippSetting = newDiv.find("#ippPlansMarker");
	ippSetting.attr("id", "ippPlansMarker" + counter);
	
	var ippMIDStatusEnable = newDiv.find("#midStatusEnable");
	ippMIDStatusEnable.attr("id", "midStatusEnable" + counter);
	ippMIDStatusEnable.attr("name", "midStatus" + counter);
	
	var ippMIDStatusDisable = newDiv.find("#midStatusDisable");
	ippMIDStatusDisable.attr("id", "midStatusDisable" + counter);
	ippMIDStatusDisable.attr("name", "midStatus" + counter);
	
	var preAuthTypeEnable = newDiv.find("#preAuthTypeEnable");
	preAuthTypeEnable.attr("id", "preAuthTypeEnable" + counter);
	preAuthTypeEnable.attr("name", "preAuthTypePass" + counter);
	
	var preAuthTypeDisable = newDiv.find("#preAuthTypeDisable");
	preAuthTypeDisable.attr("id", "preAuthTypeDisable" + counter);
	preAuthTypeDisable.attr("name", "preAuthTypePass" + counter);
	
	var ippCheckbox = newDiv.find("#ippCheckbox");
	ippCheckbox.attr("name", "ippCheckbox" + counter);
	
	var retailCheckbox = newDiv.find("#retailCheckbox");
	retailCheckbox.attr("name", "retailCheckbox" + counter);
	
	var tpaCheckbox = newDiv.find("#tpaCheckbox");
	tpaCheckbox.attr("name", "tpaCheckbox" + counter);
	
	var cashOutCheckbox = newDiv.find("#cashOutCheckbox");
	cashOutCheckbox.attr("name", "cashOutCheckbox" + counter);
	
	var preAuthCheckbox = newDiv.find("#preAuthCheckbox");
	preAuthCheckbox.attr("name", "preAuthCheckbox" + counter);
	
	var amexCheckbox = newDiv.find("#amexCheckbox");
	amexCheckbox.attr("name", "amexCheckbox" + counter);
	
/*	var jcbCheckbox = newDiv.find("#jcbCheckbox");
	jcbCheckbox.attr("name", "jcbCheckbox" + counter);*/
	
/*	var upiCheckbox = newDiv.find("#upiCheckbox");
	upiCheckbox.attr("name", "upiCheckbox" + counter);*/
	
	var myDebitCheckbox = newDiv.find("#myDebitCheckbox");
	myDebitCheckbox.attr("name", "myDebitCheckbox" + counter);
	
	var qrCheckbox = newDiv.find("#qrCheckbox");
	qrCheckbox.attr("name", "qrCheckbox" + counter);

	var memberCheckbox = newDiv.find("#memberCheckbox");
	memberCheckbox.attr("name", "memberCheckbox" + counter);
	
	var cardSchemeSetting = newDiv.find("#cardSchemeSetting");
	cardSchemeSetting.attr("id", "cardSchemeSetting" + counter);
	
	var cvmSettingMain = newDiv.find("#cvmSettingMain");
	cardSchemeSetting.attr("id", "cvmSettingMain" + counter);
	
	var fasspayWalletCheckbox = newDiv.find("#fasspayWalletCheckbox");
	fasspayWalletCheckbox.attr("name", "fasspayWalletCheckbox" + counter);
	
	var fasspayWalletOption = newDiv.find("#fasspayWalletOption");
	fasspayWalletOption.attr("id", "fasspayWalletOption" + counter);
	fasspayWalletOption.hide();
	
	var fasspayQRCheckbox = newDiv.find("#fasspayQRCheckbox");
	fasspayQRCheckbox.attr("name", "fasspayQRCheckbox" + counter);
	
	var alipayQRCheckbox = newDiv.find("#alipayQRCheckbox");
	alipayQRCheckbox.attr("name", "alipayQRCheckbox" + counter);
	
	var boostQRCheckbox = newDiv.find("#boostQRCheckbox");
	boostQRCheckbox.attr("name", "boostQRCheckbox" + counter);
	
	var grabpayQRCheckbox = newDiv.find("#grabpayQRCheckbox");
	grabpayQRCheckbox.attr("name", "grabpayQRCheckbox" + counter);
	
	var maybankQRCheckbox = newDiv.find("#maybankQRCheckbox");
	maybankQRCheckbox.attr("name", "maybankQRCheckbox" + counter);
	
	var mcashQRCheckbox = newDiv.find("#mcashQRCheckbox");
	mcashQRCheckbox.attr("name", "mcashQRCheckbox" + counter);
	
//	var netspayQRCheckbox = newDiv.find("#netspayQRCheckbox");
//	netspayQRCheckbox.attr("name", "netspayQRCheckbox" + counter);
	
	var tngQRCheckbox = newDiv.find("#tngQRCheckbox");
	tngQRCheckbox.attr("name", "tngQRCheckbox" + counter);
	
	var unionpayQRCheckbox = newDiv.find("#unionpayQRCheckbox");
	unionpayQRCheckbox.attr("name", "unionpayQRCheckbox" + counter);
	
	var vcashQRCheckbox = newDiv.find("#vcashQRCheckbox");
	vcashQRCheckbox.attr("name", "vcashQRCheckbox" + counter);
		
	var shopeepayQRCheckbox = newDiv.find("#shopeepayQRCheckbox");
	shopeepayQRCheckbox.attr("name", "shopeepayQRCheckbox" + counter);
	
	var wechatpaymyQRCheckbox = newDiv.find("#wechatpaymyQRCheckbox");
	wechatpaymyQRCheckbox.attr("name", "wechatpaymyQRCheckbox" + counter);
	
	var wechatpaycnQRCheckbox = newDiv.find("#wechatpaycnQRCheckbox");
	wechatpaycnQRCheckbox.attr("name", "wechatpaycnQRCheckbox" + counter);
	
	var duitNowQRCheckbox = newDiv.find("#duitNowQRCheckbox");
	duitNowQRCheckbox.attr("name", "duitNowQRCheckbox" + counter);
	
	var ippPlanTemplate = newDiv.find("#ippPlanTemplate");
	ippPlanTemplate.attr("id", "ippPlanTemplate" + counter);
	
	var ippPlanTemplateCounter = newDiv.find("#planTemplateCounter");
	ippPlanTemplateCounter.attr("id", "planTemplateCounter" + counter);	
	
	var midPaymentTypeErrorDiv = newDiv.find("#midPaymentTypeError");
	midPaymentTypeErrorDiv.attr("id", "midPaymentTypeError" + counter);		
	
	var firstIppCounter = ippPlanTemplateCounter.val();
	
	var ippPlanCode = newDiv.find("#planCode");
	ippPlanCode.attr("name", "planCode" + counter + "-" + firstIppCounter);
	ippPlanCode.attr("id", "planCode" + counter + "-" + firstIppCounter);
	
	var createIppPlanButton = newDiv.find("#createIppPlanButton");
	createIppPlanButton.attr("id", "createIppPlanButton" + counter);
	
	var planCodeSelect = newDiv.find("#selectplanCode");
	planCodeSelect.attr("name", "selectplanCode" + counter + "-" + firstIppCounter);
	planCodeSelect.attr("id", "selectplanCode" + counter + "-" + firstIppCounter);
	
	var planCodeStatusEnable = newDiv.find("#ippStatusEnable");
	planCodeStatusEnable.attr("name", "ippStatus" + counter + "-" + firstIppCounter );
	planCodeStatusEnable.attr("id", "ippStatusEnable" + counter + "-" + firstIppCounter );
	
	var planCodeStatusDisable = newDiv.find("#ippStatusDisable");
	planCodeStatusDisable.attr("name", "ippStatus" + counter + "-" + firstIppCounter );
	planCodeStatusDisable.attr("id", "ippStatusDisable" + counter + "-" + firstIppCounter );
	
	var ippPlanStatusDiv = newDiv.find("#ippPlanStatus");
	ippPlanStatusDiv.attr("id", "ippPlanStatus" + counter + "-" + firstIppCounter );
	ippPlanStatusDiv.hide();
	
	var deleteIppIcon = newDiv.find("#removeIppPlan");
	deleteIppIcon.attr("id","removeIppPlan" + counter + "-" + firstIppCounter);
	deleteIppIcon.hide();
	
	var planCodeMapHidden = newDiv.find("#planCodeMap");
	planCodeMapHidden.attr('name', 'planCodeMap'+counter);
	planCodeMapHidden.attr('id', 'planCodeMap'+counter);
	planCodeMapHidden.val("0");
	
	createIppPlanButton.on('click',function(e) {
		var currentCounter = $("#planTemplateCounter" + counter).val();
		var incrementedCounter = parseInt(currentCounter) + 1;
		createNewIppPlanOption(counter, incrementedCounter);
		$('#scrollBox').css('height', $('#step1').height());
	});
	
	ippPlanCode.on('change',function(e) {
		document.getElementById("selectplanCode" + counter + "-" + firstIppCounter).innerHTML = document.getElementById("planCode" + counter + "-" + firstIppCounter).value;
		thisHideError("#planCodeError" + counter + "-"+firstIppCounter);
	});
	
	var ippSettingDetails = newDiv.find("#ippSettingDetails");
	$(ippSettingDetails).hide();
	ippSettingDetails.attr("id", "ippSettingDetails" + counter);
	
	var ippPlanCodeErrorDiv = ippSettingDetails.find("#planCodeError");
	ippPlanCodeErrorDiv.attr("id","planCodeError" + + counter + "-" + firstIppCounter);
	
	ippCheckbox.on('change',function(e) {
	    $('#scrollBox').css('height', $('#step1').height());
		thisHideError("#midPaymentTypeError" + counter);		
		if(ippCheckbox.is(':checked')){
		    retailCheckbox.prop( "checked", false).prop( "disabled", true );
		    qrCheckbox.prop( "checked", false ).prop( "disabled", true );
		    fasspayWalletCheckbox.prop( "checked", false ).prop( "disabled", true );
		    memberCheckbox.prop( "checked", false ).prop( "disabled", true );
		    cardSchemeSelectionEdit(cardScheme,true, serviceProvider.val());
		}else{
		   if (serviceProvider.val().toUpperCase() === "ACS") {
			    retailCheckbox.prop( "disabled", false );
			    qrCheckbox.prop( "disabled", false );
			    memberCheckbox.prop( "disabled", false );
			    cardSchemeSelection(cardScheme,false, serviceProvider.val());
			}
			if (serviceProvider.val().toUpperCase() === "GP") {
			 retailCheckbox.prop( "disabled", false );
			}
		}
	});
	

	updatePaymentTypeCheckBoxesProperties();
	
	memberCheckbox.on('change',function(e) {
		thisHideError("#midPaymentTypeError" + counter);
		if (memberCheckbox.is(':checked')) {
			ippCheckbox.prop( "checked", false).prop( "disabled", true );
			retailCheckbox.prop("checked", false).prop( "disabled", true );
			qrCheckbox.prop("checked", false).prop( "disabled", true );
			cardSchemeSetting.hide();
			cvmSettingMain.hide();
		} else {
			ippCheckbox.prop( "checked", false).prop( "disabled", false );
			retailCheckbox.prop("checked", false).prop( "disabled", false );
			qrCheckbox.prop("checked", false).prop( "disabled", false );
			cardSchemeSetting.show();
			cvmSettingMain.show();
		}

		$('#scrollBox').css('height', $('#step1').height());
	});
	
	retailCheckbox.on('change',function(e) {
		thisHideError("#midPaymentTypeError" + counter);
		
		if (retailCheckbox.is(':checked')) {
			ippCheckbox.prop( "checked", false).prop( "disabled", true );
			cardSchemeSetting.show();
			cvmSettingMain.show();
			hostSwingPrioritySetting.show();
			preAuthTypeSection.hide();
			
			if (serviceProvider.val().toUpperCase() === "HLB") {
				retailCheckbox.prop("checked", true);
				myDebitCheckbox.prop("checked", false).prop( "disabled", true );
				preAuthCheckbox.prop("checked", false).prop( "disabled", true );
			} else if (serviceProvider.val().toUpperCase() === "AMB") {
			retailCheckbox.prop("checked", true);
			myDebitCheckbox.prop("checked", true);
			} else if (serviceProvider.val().toUpperCase() === "MBB") {
				retailCheckbox.prop("checked", true);
				amexCheckbox.prop("checked", false).prop( "disabled", true );
				upiCheckbox.prop("checked", false).prop( "disabled", true );
			}
		} else if (qrCheckbox.is(':checked')) {
			ippCheckbox.prop( "checked", false).prop( "disabled", true );
			cardSchemeSetting.hide();
			cvmSettingMain.hide();
			hostSwingPrioritySetting.hide();
			preAuthTypeSection.hide();
			hostSwingPriority.val("");
		} 
		else if (!retailCheckbox.is(':checked')) {
			preAuthTypeSection.hide();
			hostSwingPrioritySetting.hide();
			hostSwingPriority.val("");

			if (serviceProvider.val().toUpperCase() === "HLB") {
				myDebitCheckbox.prop("checked", false).prop( "disabled", false );
				preAuthCheckbox.prop("checked", false).prop( "disabled", false );
			}if (serviceProvider.val().toUpperCase() === "GP") {
				ippCheckbox.prop( "checked", false).prop( "disabled", false );
			}else if (serviceProvider.val().toUpperCase() === "ACS") {
				ippCheckbox.prop( "checked", false).prop( "disabled", false );
			}else if (serviceProvider.val().toUpperCase() === "AMB") {
				retailCheckbox.prop("checked", false);
				myDebitCheckbox.prop("checked", false);
			} else if (serviceProvider.val().toUpperCase() === "MBB") {
				amexCheckbox.prop("checked", false).prop( "disabled", false );
				upiCheckbox.prop("checked", false).prop( "disabled", false );
			}
		}
	});
	
	myDebitCheckbox.on('change',function(e) {
		thisHideError("#midPaymentTypeError" + counter);
		if (!myDebitCheckbox.is(':checked')){
				if(serviceProvider.val().toUpperCase() === "AMB") {
				retailCheckbox.prop("checked", false);
				myDebitCheckbox.prop("checked", false);
				hostSwingPrioritySetting.hide();
				preAuthTypeSection.hide();
			}
			else if(serviceProvider.val().toUpperCase() === "HLB"){
				retailCheckbox.prop("checked", false).prop( "disabled", false );
				preAuthCheckbox.prop("checked", false).prop( "disabled", false );
			}
		}
		else if (myDebitCheckbox.is(':checked') && serviceProvider.val().toUpperCase() === "HLB") {
			myDebitCheckbox.prop("checked", true);
			retailCheckbox.prop("checked", false).prop( "disabled", true );
			preAuthCheckbox.prop("checked", false).prop( "disabled", true );
		}
		else if (myDebitCheckbox.is(':checked') && serviceProvider.val().toUpperCase() === "AMB") {
			retailCheckbox.prop("checked", true);
			myDebitCheckbox.prop("checked", true);
			hostSwingPrioritySetting.show();
			preAuthTypeSection.hide();
		}
	});
	
	qrCheckbox.on('change',function(e) {
		thisHideError("#midPaymentTypeError" + counter);
		if (qrCheckbox.is(':checked')) {
			ippCheckbox.prop( "checked", false).prop( "disabled", true );
			if (retailCheckbox.is(':checked')) {
				cardSchemeSetting.show();
				cvmSettingMain.show();
			} else {
				cardSchemeSetting.hide();
				cvmSettingMain.hide();
			}
		} else {
			if (!retailCheckbox.is(':checked')) {
				ippCheckbox.prop( "checked", false).prop( "disabled", false );
			}
			cardSchemeSetting.show();
			cvmSettingMain.show();
		}
		updateFacepayAvailability();
	});

	fasspayWalletCheckbox.on('change',function(e) {
		thisHideError("#midPaymentTypeError" + counter);
		if (fasspayWalletCheckbox.is(':checked')) {
			fasspayWalletOption.show();
			cardSchemeSetting.hide();
			cvmSettingMain.hide();
		} else {
			fasspayWalletOption.hide();
			cardSchemeSetting.show();
			cvmSettingMain.show();

			uncheckFasspayWalletCheckBoxes();
		}

		$('#scrollBox').css('height', $('#step1').height());
	});
	
	amexCheckbox.on('change',function(e) {
		thisHideError("#midPaymentTypeError" + counter);
		if (amexCheckbox.is(':checked')) {
			retailCheckbox.prop("checked", false).prop( "disabled", true );
/*			jcbCheckbox.prop("checked", false).prop( "disabled", true );
			upiCheckbox.prop("checked", false).prop( "disabled", true );*/
		} else {
			retailCheckbox.prop("checked", false).prop( "disabled", false );
/*			jcbCheckbox.prop("checked", false).prop( "disabled", false );
			upiCheckbox.prop("checked", false).prop( "disabled", false );*/
		}
	});
	
		preAuthCheckbox.on('change',function(e) {
		thisHideError("#midPaymentTypeError" + counter);
		if (!preAuthCheckbox.is(':checked')){
			preAuthTypeSection.hide();
				if(serviceProvider.val().toUpperCase() === "HLB"){
				retailCheckbox.prop("checked", false).prop( "disabled", false );
				myDebitCheckbox.prop("checked", false).prop( "disabled", false );
			}
		}
		else if (preAuthCheckbox.is(':checked') && serviceProvider.val().toUpperCase() === "HLB") {
			preAuthCheckbox.prop("checked", true);
			retailCheckbox.prop("checked", false).prop( "disabled", true );
			myDebitCheckbox.prop("checked", false).prop( "disabled", true );
			preAuthTypeSection.show();
		}
	});
/*	jcbCheckbox.on('change',function(e) {
		thisHideError("#midPaymentTypeError" + counter);
		if (jcbCheckbox.is(':checked')) {
			amexCheckbox.prop("checked", false).prop( "disabled", true );
		} else {
			if(upiCheckbox.is(':checked') || retailCheckbox.is(':checked')){
				amexCheckbox.prop("checked", false).prop( "disabled", true );				
			}else{
				amexCheckbox.prop("checked", false).prop( "disabled", false );				
			}
		}
	});*/
	
/*	upiCheckbox.on('change',function(e) {
		thisHideError("#midPaymentTypeError" + counter);
		if (upiCheckbox.is(':checked')) {
			amexCheckbox.prop("checked", false).prop( "disabled", true );
			retailCheckbox.prop("checked", false).prop( "disabled", true );
		} else {
			amexCheckbox.prop("checked", false).prop( "disabled", false );
			retailCheckbox.prop("checked", false).prop( "disabled", false );
			
//			if(jcbCheckbox.is(':checked') || retailCheckbox.is(':checked')){
//				amexCheckbox.prop("checked", false).prop( "disabled", true );				
//			}else{
//				amexCheckbox.prop("checked", false).prop( "disabled", false );
//			}
		}
	});*/

	
	
	fasspayQRCheckbox.on('change',function(e) 	{	thisHideError("#midPaymentTypeError" + counter);	});
	alipayQRCheckbox.on('change',function(e)		{	thisHideError("#midPaymentTypeError" + counter);	});
	boostQRCheckbox.on('change',function(e)		{	thisHideError("#midPaymentTypeError" + counter);	});
	grabpayQRCheckbox.on('change',function(e)	{	thisHideError("#midPaymentTypeError" + counter);	});
	maybankQRCheckbox.on('change',function(e)	{	thisHideError("#midPaymentTypeError" + counter);	});
	mcashQRCheckbox.on('change',function(e)		{	thisHideError("#midPaymentTypeError" + counter);	});
	tngQRCheckbox.on('change',function(e) 		{	thisHideError("#midPaymentTypeError" + counter);	});
	unionpayQRCheckbox.on('change',function(e) 	{	thisHideError("#midPaymentTypeError" + counter);	});
	vcashQRCheckbox.on('change',function(e) 		{	thisHideError("#midPaymentTypeError" + counter);	});
	shopeepayQRCheckbox.on('change',function(e) {	thisHideError("#midPaymentTypeError" + counter);	});
	wechatpaymyQRCheckbox.on('change',function(e) {	thisHideError("#midPaymentTypeError" + counter);	});
	wechatpaycnQRCheckbox.on('change',function(e) {	thisHideError("#midPaymentTypeError" + counter);	});
	duitNowQRCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });

	tpaCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	cashOutCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	preAuthCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	
	amexCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
/*	jcbCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });
	upiCheckbox.on('change',function(e) { thisHideError("#midPaymentTypeError" + counter); });*/
	
	//MDR settings
	
	var retailMdrSetting = newDiv.find("#retailMdrSetting");
	retailMdrSetting.attr("id", "retailMdrSetting" + counter);
	retailMdrSetting.hide();
	
	//MDR settings
	
	newDiv.show().css("display","block");
	// append the clone after last element
	if(counter == 0) {
		$("#paymentOptionMarker").after(newDiv);		
	} else {
		var c = counter - 1;
		// console.log("Searching Payment Option at [" + c + "]");
		// check whether the previous payment option still exist
		while($("#paymentOption" + c).length == 0 && c >= 0) {
			// console.log("Payment Option [" + c + "] was removed");
			// set the previous index lower
			c = c - 1;
		}
		if(c < 0) {
			// console.log("no payment option in the list, appending new payment option to (hidden)template");
			$("#paymentOptionMarker").after(newDiv);
		} else {
			// console.log("appending new payment option to index [" + c + "]");
			$("#paymentOption" + c).after(newDiv);
		}
	}
	// resize scrollbox
	$('#scrollBox').css('height', $('#step1').height());
	$('#editCompanyIdMap').val(parseInt(counter) + 1);
	
	function uncheckPaymentTypes(){
		ippCheckbox.prop("disabled", false).prop("checked", false);
		retailCheckbox.prop( "disabled", false ).prop( "checked", false );
		myDebitCheckbox.prop( "disabled", false ).prop( "checked", false );
		qrCheckbox.prop( "disabled", false ).prop( "checked", false );
		memberCheckbox.prop( "disabled", false ).prop( "checked", false );
		fasspayWalletCheckbox.prop( "disabled", false ).prop( "checked", false );
		uncheckFasspayWalletCheckBoxes();
		fasspayWalletOption.hide();
		tpaCheckbox.prop("disabled", false).prop("checked", false);
		cashOutCheckbox.prop("disabled", false).prop("checked", false);
		preAuthCheckbox.prop("disabled", false).prop("checked", false);
		amexCheckbox.prop("disabled", false).prop("checked", false);
/*		jcbCheckbox.prop("disabled", false).prop("checked", false);
		upiCheckbox.prop("disabled", false).prop("checked", false);*/
	}

	function uncheckFasspayWalletCheckBoxes(){
		fasspayQRCheckbox.prop( "checked", false );
		alipayQRCheckbox.prop( "checked", false );
		boostQRCheckbox.prop( "checked", false );
		grabpayQRCheckbox.prop( "checked", false );
		maybankQRCheckbox.prop( "checked", false );
		mcashQRCheckbox.prop( "checked", false );
//		netspayQRCheckbox.prop( "checked", false );
		tngQRCheckbox.prop( "checked", false );
		unionpayQRCheckbox.prop( "checked", false );
		vcashQRCheckbox.prop( "checked", false );
		shopeepayQRCheckbox.prop( "checked", false );
		wechatpaymyQRCheckbox.prop( "checked", false );
		wechatpaycnQRCheckbox.prop( "checked", false );
		duitNowQRCheckbox.prop("checked", false);
	}

	function updatePaymentTypeCheckBoxesProperties(){
		tpaCheckbox.prop("checked", false).prop("disabled", true);
		preAuthCheckbox.prop("checked", false).prop("disabled", true);
		cashOutCheckbox.prop("checked", false).prop("disabled", true);
		amexCheckbox.prop("checked", false).prop("disabled", true);
/*		jcbCheckbox.prop("checked", false).prop("disabled", true);
		upiCheckbox.prop("checked", false).prop("disabled", true);*/
		if(serviceProvider.val().toUpperCase() === "AMB"){
			//retailCheckbox.prop("checked", true);
			//myDebitCheckbox.prop("checked", true);
			ippCheckbox.prop("checked", false).prop("disabled", true);
			fasspayWalletCheckbox.prop( "checked", false ).prop( "disabled", true );
			uncheckFasspayWalletCheckBoxes();
			
			memberCheckbox.prop( "checked", false ).prop( "disabled", true );
			qrCheckbox.prop( "checked", false ).prop( "disabled", true );
			cardSchemeSetting.show();
			cvmSettingMain.show();
			
		} else if(serviceProvider.val().toUpperCase() === "ACS"){
			myDebitCheckbox.prop( "checked", false ).prop( "disabled", true );
			
			fasspayWalletCheckbox.prop( "checked", false ).prop( "disabled", true );
			uncheckFasspayWalletCheckBoxes();
			cardSchemeSetting.show();
			cvmSettingMain.show();
			
		} else if(serviceProvider.val().toUpperCase() === "HLB"){
			qrCheckbox.prop( "checked", false ).prop( "disabled", true );
			ippCheckbox.prop("checked", false).prop("disabled", true);
			preAuthCheckbox.prop("checked", false).prop("disabled", false);
			fasspayWalletCheckbox.prop( "checked", false ).prop( "disabled", true );
			uncheckFasspayWalletCheckBoxes();
			
			memberCheckbox.prop( "checked", false ).prop( "disabled", true );
			cardSchemeSetting.show();
			cvmSettingMain.show();
			
		} else if(serviceProvider.val().toUpperCase() === "FP"){
			retailCheckbox.prop( "checked", false ).prop( "disabled", true );
			myDebitCheckbox.prop( "checked", false ).prop( "disabled", true );
			ippCheckbox.prop("checked", false).prop("disabled", true);
			qrCheckbox.prop( "checked", false ).prop( "disabled", true );
			memberCheckbox.prop( "checked", false ).prop( "disabled", true );
			cardSchemeSetting.show();
			cvmSettingMain.show();
		} else if (serviceProvider.val().toUpperCase() === "TPA") {
			ippCheckbox.prop("checked", false).prop("disabled", true);
			retailCheckbox.prop("checked", false).prop("disabled", true);
			myDebitCheckbox.prop("checked", false).prop("disabled", true);
			qrCheckbox.prop("checked", false).prop("disabled", true);
			memberCheckbox.prop("checked", false).prop("disabled", true);
			fasspayWalletCheckbox.prop("checked", false).prop("disabled", true);
			tpaCheckbox.prop("checked", false).prop("disabled", false);
			preAuthCheckbox.prop("checked", false).prop("disabled", false);
			cashOutCheckbox.prop("checked", false).prop("disabled", false);
			cardSchemeSetting.show();
			cvmSettingMain.show();
		} else if (serviceProvider.val().toUpperCase() === "GP") {
			myDebitCheckbox.prop("checked", false).prop("disabled", true);
			qrCheckbox.prop("checked", false).prop("disabled", true);
			memberCheckbox.prop("checked", false).prop("disabled", true);
			fasspayWalletCheckbox.prop("checked", false).prop("disabled", true);
			cardSchemeSetting.show();
			cvmSettingMain.show();
		} else if (serviceProvider.val().toUpperCase() === "MBB") {
			myDebitCheckbox.prop("checked", false).prop("disabled", true);
			ippCheckbox.prop("checked", false).prop("disabled", true);
			amexCheckbox.prop("checked", false).prop("disabled", false);
/*			jcbCheckbox.prop("checked", false).prop("disabled", false);
			upiCheckbox.prop("checked", false).prop("disabled", false);*/
			fasspayWalletCheckbox.prop("checked", false).prop("disabled", true);
			uncheckFasspayWalletCheckBoxes();
			qrCheckbox.prop("checked", false).prop("disabled", true);
			memberCheckbox.prop("checked", false).prop("disabled", true);
			cardSchemeSetting.show();
			cvmSettingMain.show();
		}  else if (serviceProvider.val().toUpperCase() === "UOB") {
			myDebitCheckbox.prop("checked", false).prop("disabled", true);
			ippCheckbox.prop("checked", false).prop("disabled", true);
			amexCheckbox.prop("checked", false).prop("disabled", true);
			//upiCheckbox.prop("checked", false).prop("disabled", true);
			fasspayWalletCheckbox.prop("checked", false).prop("disabled", true);
			uncheckFasspayWalletCheckBoxes();
			qrCheckbox.prop("checked", false).prop("disabled", true);
			memberCheckbox.prop("checked", false).prop("disabled", true);
			cardSchemeSetting.show();
			cvmSettingMain.show();
		} else if (serviceProvider.val().toUpperCase() === "CIMB") {
			// CIMB is Retail only - every other payment type stays disabled/unchecked
			myDebitCheckbox.prop("checked", false).prop("disabled", true);
			ippCheckbox.prop("checked", false).prop("disabled", true);
			amexCheckbox.prop("checked", false).prop("disabled", true);
			fasspayWalletCheckbox.prop("checked", false).prop("disabled", true);
			uncheckFasspayWalletCheckBoxes();
			qrCheckbox.prop("checked", false).prop("disabled", true);
			memberCheckbox.prop("checked", false).prop("disabled", true);
			cardSchemeSetting.show();
			cvmSettingMain.show();
		} else {
			uncheckPaymentTypes();
		}
	}
}

// FacePay routes exclusively through the QR payment rail - a company with no QR-enabled MID
// cannot actually process a FacePay transaction (see AeonBayar Bank Console FacePay validation).
// #facepayCheckbox only exists on the Create Company page (createCompany.jsp), not Edit Company -
// this function is a no-op (facepayCheckbox.length === 0) when called from anywhere it's absent.
// Global (not scoped inside createNewPaymentOption()) since it must check across ALL MID rows,
// not just the row whose handler triggered it. Every QR checkbox shares the literal id="qrCheckbox"
// (only the name attribute gets the row counter suffix - see qrCheckbox.attr("name", ...) above),
// so rows must be walked via [id^=paymentOption] + .find("#qrCheckbox") per row, exactly like the
// existing validatePaymentOption()/renderPaymentOption() functions already do - never a bare
// $("#qrCheckbox"), which would only ever return the first row's checkbox.
function updateFacepayAvailability() {
	var facepayCheckbox = $("#facepayCheckbox");
	if (facepayCheckbox.length === 0) {
		return;
	}
	var anyQrChecked = false;
	$("#step1").find("[id^=paymentOption]").not("#paymentOptionMarker").each(function() {
		if ($(this).find("#qrCheckbox").is(":checked")) {
			anyQrChecked = true;
		}
	});
	if (anyQrChecked) {
		facepayCheckbox.prop("disabled", false);
	} else {
		facepayCheckbox.prop("checked", false).prop("disabled", true);
	}
}

function removePaymentOption(counter) {
	// console.log("removing payment option [" + counter + "]");
	$("#paymentOption" + counter).remove();
	// resize scrollbox
	$('#scrollBox').css('height', $('#step1').height());
	updateFacepayAvailability();
}

function removeIppPlan(counter) {
	$("#ippPlanTemplate" + counter).remove();
	// resize scrollbox
	$('#scrollBox').css('height', $('#step1').height());
}

function removeIppPlanForEditCompany(counter, incrementCounter) {
	$("#ippPlanTemplate" + counter + "-" + incrementCounter).remove();
	// resize scrollbox
	$('#scrollBox').css('height', $('#step1').height());
}

/**
 * Validate payment options on submitting form
 * @returns {Boolean}
 */
function validatePaymentOption() {
	//console.log("validating payment option...");
	var opts = $("#step1").find("[id^=paymentOption]").not("#paymentOptionMarker");
	// console.log("found [" + opts.length + "] payment options");
	if (opts.length <= 0) {
		return false;
	}
	var error = false;
	var addedPlanCodeList = [];
	var initialPlanCodeOccurenceMap = {};
	var addedCardSchemes = []
	var addedCardSchemesIPP = []

	opts.each(function(index) {
		// console.log("validating payment option at index : [" + index + "]");
		// get element index in form
		// var ind = this.id.slice(-1);
		var ind = this.id.match(/\d+/g).map(Number);
		// mid - format
		var midInput = $(this).find("#mid");
		var mid = midInput.val();

		var mid_regex = regex_mid;
		var isMbbAmex = isMbbAmexCardScheme($(this).find("[id^=cardScheme]"), $(this).find("#serviceProvider").val().toUpperCase());
		if (isMbbAmex) {
			mid_regex = regex_mid_mbb_amex;
		}

		if (!successValidateField(mid, mid_regex, "#mid" + ind + "Error", error_mid)) {
			error = true;
		}

		var serviceInput = $(this).find("#serviceProvider");
		var service = serviceInput.val();
		var serviceList = opts.find("#serviceProvider").not(serviceInput);

		var allMidInputs = $("#step1 [id^=paymentOption] #mid");
		var allSPInputs = $("#step1 [id^=paymentOption] #serviceProvider");
		var allMidValues = [];

		for (var k = 0; k <= allMidInputs.length; k++) {
			if (typeof allMidInputs[k] != 'undefined') {
				allMidValues.push(allMidInputs[k].value + "|" + allSPInputs[k].value);
			}
		}

		for (var i = 0; i < allMidValues.length; i++) {
			var theMid = allMidValues[i].split('|');
			if (i != ind && mid == theMid[0] && service == theMid[1]) {
				$("#mid" + ind + "Error span").html("Duplicate MID in form");
				$("#mid" + ind + "Error").show();
				error = true;
			}
		}
		
		var allHostSwingInputs = $("#step1 [id^=paymentOption] #hostSwingPriority");
		var allHostSwingValues = [];
		
		for (var k = 0; k <= allHostSwingInputs.length; k++) {
			if (typeof allHostSwingInputs[k] != 'undefined') {
				allHostSwingValues.push(allHostSwingInputs[k].value);
			}
		}
		
		for (var i = 0; i < allHostSwingValues.length; i++) {
			if (i != ind && hostSwingPriority == allHostSwingValues[i]) {
				$("#hostSwingPriority" + ind + "Error span").html("Duplicate Host Swing Priority in form");
				$("#hostSwingPriority" + ind + "Error").show();
				error = true;
			}
		}

		// mid - duplicates in form
		/*
		var midList = opts.find("#mid").not(midInput);
		midList.each(function(index) { 
			if(mid == $(this).val()) {
				serviceList.each(function(index) { 
					if(service == $(this).val()){ 
						$("#mid" + ind + "Error span").html("Duplicate MID in form");
						$("#mid" + ind + "Error").show();
						$("#serviceProvider" + ind + "Error span").html("Duplicate service provider in form");
						$("#serviceProvider" + ind + "Error").show();
						error = true;	
					}
				});
			}
		});
		*/

		// ipp
		var ippCheckbox=$(this).find("#ippCheckbox");
		var retailCheckbox = $(this).find("#retailCheckbox");
		var myDebitCheckBox = $(this).find("#myDebitCheckBox");
		var memberCheckbox = $(this).find("#memberCheckbox");
		var qrCheckbox = $(this).find("#qrCheckbox");
		var fasspayWalletCheckbox = $(this).find("#fasspayWalletCheckbox");
		var tpaCheckbox = $(this).find("#tpaCheckbox");
		var cashOutCheckbox = $(this).find("#cashOutCheckbox");
		var preAuthCheckbox = $(this).find("#preAuthCheckbox");
		var amexCheckbox = $(this).find("#amexCheckbox");
/*		var jcbCheckbox = $(this).find("#jcbCheckbox");
		var upiCheckbox = $(this).find("#upiCheckbox");*/

		var fasspayQRCheckbox = $(this).find("#fasspayQRCheckbox");
		var alipayQRCheckbox = $(this).find("#alipayQRCheckbox");
		var boostQRCheckbox = $(this).find("#boostQRCheckbox");
		var grabpayQRCheckbox = $(this).find("#grabpayQRCheckbox");
		var maybankQRCheckbox = $(this).find("#maybankQRCheckbox");
		var mcashQRCheckbox = $(this).find("#mcashQRCheckbox");
		//var netspayQRCheckbox=$(this).find("#netspayQRCheckbox");
		var tngQRCheckbox = $(this).find("#tngQRCheckbox");
		var unionpayQRCheckbox = $(this).find("#unionpayQRCheckbox");
		var vcashQRCheckbox = $(this).find("#vcashQRCheckbox");
		var shopeepayQRCheckbox = $(this).find("#shopeepayQRCheckbox");
		var wechatpaymyQRCheckbox = $(this).find("#wechatpaymyQRCheckbox");
		var wechatpaycnQRCheckbox = $(this).find("#wechatpaycnQRCheckbox");
		var duitNowQRCheckbox = $(this).find("#duitNowQRCheckbox");

		var hostSwingPriorityInput = $(this).find("#hostSwingPriority");
		var hostSwingPriority = hostSwingPriorityInput.val();

		if (retailCheckbox.is(':checked') &&
			!successValidateField(hostSwingPriority, regex_hostSwingPriority, "#hostSwingPriority" + ind + "Error", error_hostSwingPriority)) {
			error = true;
		}

		if ($(this).attr('id')=="paymentOption0"){
			if (!$(retailCheckbox).is(":checked") && $(ippCheckbox).is(":checked")) {
				$("#midPaymentTypeError" + ind + " span").html("IPP cannot be a primary MID");
				$("#midPaymentTypeError" + ind).show();
				error = true;
			}
		}
		
		// payment type there at least 1 checkbox must be ticked
		if (!$(retailCheckbox).is(":checked")
			&& !$(qrCheckbox).is(":checked")
			&& !$(fasspayWalletCheckbox).is(":checked")
			&& !$(memberCheckbox).is(":checked")
			&& !$(ippCheckbox).is(":checked")
			&& !$(myDebitCheckbox).is(":checked")
			&& !$(tpaCheckbox).is(":checked")
			&& !$(cashOutCheckbox).is(":checked")
			&& !$(preAuthCheckbox).is(":checked")
			&& !$(amexCheckbox).is(":checked")
/*			&& !$(jcbCheckbox).is(":checked")
			&& !$(upiCheckbox).is(":checked")*/) {
			$("#midPaymentTypeError" + ind + " span").html("Invalid payment type");
			$("#midPaymentTypeError" + ind).show();
			error = true;
		}

		// card scheme must hav at least one value for these payment type
		if (($(retailCheckbox).is(":checked")
			|| $(myDebitCheckbox).is(":checked")
			|| $(ippCheckbox).is(":checked")
			|| $(tpaCheckbox).is(":checked")
			|| $(cashOutCheckbox).is(":checked")
			|| $(preAuthCheckbox).is(":checked")
			|| $(amexCheckbox).is(":checked")
/*			|| $(jcbCheckbox).is(":checked")
			|| $(upiCheckbox).is(":checked")*/)
			&& !$(fasspayWalletCheckbox).is(":checked")
			&& !$(memberCheckbox).is(":checked")) {

			var serviceList = opts.find("#serviceProvider").not(serviceInput);
			//Standardize number of alphabet in the service provider
			if(service == "GP"){
				service = "GPO";
			}
			/*
			serviceList.each(function(index) {
				if (service == $(this).val()) {
					$("#serviceProvider" + ind + "Error span").html("Duplicate service provider in form");
					$("#serviceProvider" + ind + "Error").show();
					error = true;
				}
			});
			*/

			var cardScheme = $(this).find("[id^=cardScheme]")
				.not("#cardSchemeSetting" + ind)
				.not("#cardScheme_chosen");

			if (cardScheme[0].selectedOptions != undefined) {
				if (cardScheme[0].selectedOptions.length == 0) {
					thisShowError("#midCardScheme" + ind + "Error", "Please choose one card scheme");
					error = true;
				} else {
					thisHideError("#midCardScheme" + ind + "Error");
					var cvmError = false;
					for (var t = 0; t < cardScheme[0].selectedOptions.length; t++) {
						var cardSchemeSplit = cardScheme[0].selectedOptions[t].value.split("_");
						var cardSchemeName = cardSchemeSplit[0] + "_" + cardSchemeSplit[1].replace(/\ /g, '_');
						if (!successValidateField($("#cvmLimit" + ind + "_" + cardSchemeName).val(), regex_cvmLimit, "#cvmLimitError" + ind, error_cvmLimit)) {
							cvmError = true;
							break;
						}
					}

					if (cvmError) {
						thisShowError("#cvmLimitError" + ind, error_cvmLimit);
						error = true;
					} else {
						thisHideError("#cvmLimitError" + ind);
					}
				}
				var currentCardScheme = $(this).find("[id^=cardScheme]")
					.not("#cardSchemeSetting" + ind)
					.not("#cardScheme_chosen");
				for (var t = 0; t < currentCardScheme[0].selectedOptions.length; t++) {
				
					if($(ippCheckbox).is(":checked")){
						//Check Duplicate Card Scheme for IPP
						if (addedCardSchemesIPP.length == 0) {
							addedCardSchemesIPP.push(cardScheme[0].selectedOptions[t].value + service+ "|" + ind);
						}
						else {
							for (var r = 0; r < addedCardSchemesIPP.length; r++) {
								var schName = addedCardSchemesIPP[r].split("|");
								var isMatch = (schName[0].match("GP") !== null && service == "GPO") || (schName[0].match("ACS") !== null && service == "ACS");
								if (!isMatch && schName[0].slice(0, -3) == cardScheme[0].selectedOptions[t].value) {									
									
									$("#cardSchemeDupError" + schName[1] + " span").html("Duplicate card scheme in form");
									$("#cardSchemeDupError" + schName[1]).show();
									$("#cardSchemeDupError" + ind + " span").html("Duplicate card scheme in form");
									$("#cardSchemeDupError" + ind).show();
									error = true;
									
								}
							}
							addedCardSchemesIPP.push(cardScheme[0].selectedOptions[t].value + service+ "|" + ind);
						}
					}else{
						if (addedCardSchemes.length == 0) {
						addedCardSchemes.push(cardScheme[0].selectedOptions[t].value + service+ "|" + ind);
						}
						else {
							//log.console(addedCardSchemes);
							for (var r = 0; r < addedCardSchemes.length; r++) {
								var schName = addedCardSchemes[r].split("|");
								var isMatch = (schName[0].match("GP") !== null && service == "GPO") || (schName[0].match("ACS") !== null && service == "ACS");
								if (!isMatch && schName[0].slice(0, -3) == cardScheme[0].selectedOptions[t].value) {									
																		
									if (!schName[0].startsWith("MyDebit")) {
										$("#cardSchemeDupError" + schName[1] + " span").html("Duplicate card scheme in form");
										$("#cardSchemeDupError" + schName[1]).show();
										$("#cardSchemeDupError" + ind + " span").html("Duplicate card scheme in form");
										$("#cardSchemeDupError" + ind).show();
										error = true;
									}
								}
							}
							addedCardSchemes.push(cardScheme[0].selectedOptions[t].value + service+ "|" + ind);
						}
					}
					
				}
				/*if(!$(ippCheckbox).is(":checked") && !service == 'ACS'){	
					var currentValue = currentCardScheme.val();
					var cardSchemeList = opts.find("select[id^=cardScheme]")
						.not("#cardSchemeSetting" + ind)
						.not("#cardScheme_chosen")
						.not(currentCardScheme);
					cardSchemeList.each(function(index) {
						if (ind != 0 && currentValue != null) {
							for (var j = 0; j < currentValue.length; j++) {
								for (var i = 0; i < $(this).length; i++) {
								alert(currentValue[j]+" -- "+$(this)[i].value);
									if (currentValue[j] == $(this)[i].value) {
										var containsACS = false;
										serviceList.each(function(index) {
											if (!containsACS) {
												containsACS = $(this).val() == 'ACS';
											}
										});
									
										if (!currentValue[j].startsWith("MyDebit")) {
											$("#cardSchemeDupError" + ind + " span").html("Duplicate card scheme in form");
											$("#cardSchemeDupError" + ind).show();
											error = true;
										}
									}
								}
							}
						}
					});
				}*/
			}
		}

		/*
		if ($(this).attr('id') == "paymentOption0") {
			if (!$(retailCheckbox).is(":checked")
				&& ($(qrCheckbox).is(":checked")
					|| $(ippCheckbox).is(":checked")
					|| $(fasspayWalletCheckbox).is(":checked"))) {
				$("#midPaymentTypeError" + ind + " span").html("Primary MID must be a retail MID only");
				$("#midPaymentTypeError" + ind).show();
				error = true;
			}
		}
		*/

		if ($(fasspayWalletCheckbox).is(":checked")) {
			if (!fasspayQRCheckbox.is(":checked")
				&& !alipayQRCheckbox.is(":checked")
				&& !boostQRCheckbox.is(":checked")
				&& !grabpayQRCheckbox.is(":checked")
				&& !maybankQRCheckbox.is(":checked")
				&& !mcashQRCheckbox.is(":checked")
				&& !tngQRCheckbox.is(":checked")
				&& !unionpayQRCheckbox.is(":checked")
				&& !vcashQRCheckbox.is(":checked")
				&& !shopeepayQRCheckbox.is(":checked")
				&& !wechatpaymyQRCheckbox.is(":checked")
				&& !duitNowQRCheckbox.is(":checked")
				&& !wechatpaycnQRCheckbox.is(":checked")) {
				$("#midPaymentTypeError" + ind + " span").html("Please choose one payment type");
				$("#midPaymentTypeError" + ind).show();
				error = true;
			}
		}

		/*
		var visaCheckbox = $(this).find("#visaCheckbox");
		var mastercardCheckbox = $(this).find("#mastercardCheckbox");
		var jcbCheckbox = $(this).find("#jcbCheckbox");
		var amexCheckbox = $(this).find("#amexCheckbox");
		var unionpayCheckbox = $(this).find("#unionpayCheckbox");
		var dinersCheckbox = $(this).find("#dinersCheckbox");

		if (!$(visaCheckbox).is(":checked") && !$(mastercardCheckbox).is(":checked")
			&& !$(jcbCheckbox).is(":checked") && !$(amexCheckbox).is(":checked")
			&& !$(unionpayCheckbox).is(":checked") && !$(dinersCheckbox).is(":checked")) {
			$("#midCardSchemeError" + ind + " span").html("Please choose one card scheme");
			$("#midCardSchemeError" + ind).show();
			error = true;
		}
		*/
	});
	return error;
}

function validatePaymentOptionForEditCompany() {
	//console.log("validating payment option...");
	var error = false;
	var addedCardSchemes = [];
	var addedCardSchemesIPP = []
	
	var existingMidLoop = $("#step1").find(".existingMidValue");	
	var existingMidList = [];
	existingMidLoop.each(function(index) {
		existingMidList.push($(this).html());
	});
	
	var existingServiceLoop = $("#step1").find(".existingServiceProviderCodeValue");
	var existingServiceList = [];
	existingServiceLoop.each(function(index) {
		existingServiceList.push($(this).html());
	});
	
	for(var i = 0; i < existingMidLoop.length; i++){
		var service = existingServiceList[i];
		if(service == "GP"){
			service = "GPO";
		}
		
		if($('#isRetailEnabled'+i).val() == 'true' || $('#isMyDebitEnabled'+i).val() == 'true' || $('#isIPPEnabled'+i).val() == 'true'){ 
			var currentCardScheme = $("#step1").find("#cardScheme"+i);
			
			for(var j = 0; j < currentCardScheme[0].selectedOptions.length; j++){
				if($('#isIPPEnabled'+i).val() == 'true'){
					if(addedCardSchemesIPP.length == 0){
						if(document.getElementById("midStatusEnable" + i).checked){
							addedCardSchemesIPP.push(currentCardScheme[0].selectedOptions[j].value + service+ "|" + i);
						}
					}
					else{
						//log.console(currentCardScheme);
						for(var r=0; r<currentCardScheme.length; r++){
							for(var p=0; p<addedCardSchemesIPP.length; p++){
								var schName = addedCardSchemesIPP[p].split("|");
								var isMatch = (schName[0].match("GP") !== null && service == "GPO") || (schName[0].match("ACS") !== null && service == "ACS");
								if(!isMatch && schName[0].slice(0, -3) == currentCardScheme[0].selectedOptions[j].value && existingMidList[parseInt(schName[1])] === existingMidList[i]){
									var service = existingServiceList[i];
									
									if(!schName[0].startsWith("MyDebit")){
										if(document.getElementById("midStatusEnable" + i).checked){
											$("#cardSchemeDupError" +schName[1]+ " span").html("Duplicate card scheme in form");
											$("#cardSchemeDupError" + schName[1]).show();
											
											$("#cardSchemeDupError" +i+ " span").html("Duplicate card scheme in form");
											$("#cardSchemeDupError" + i).show();
											error = true;
										}
									}
									
								}
								
							}
							if(document.getElementById("midStatusEnable" + i).checked){
								addedCardSchemesIPP.push(currentCardScheme[0].selectedOptions[j].value + service+ "|" + i);
							}
						}
					}
				
				}else{
					if(addedCardSchemes.length == 0){
						if(document.getElementById("midStatusEnable" + i).checked){
							addedCardSchemes.push(currentCardScheme[0].selectedOptions[j].value + service+ "|" + i);
						}
					}
					else{
						for(var r=0; r<currentCardScheme.length; r++){
							
							for(var p=0; p<addedCardSchemes.length; p++){
								var schName = addedCardSchemes[p].split("|");
								var isMatch = (schName[0].match("GP") !== null && service == "GPO") || (schName[0].match("ACS") !== null && service == "ACS");

								if(!isMatch && schName[0].slice(0, -3) == currentCardScheme[0].selectedOptions[j].value && existingMidList[parseInt(schName[1])] === existingMidList[i]){
									if(!schName[0].startsWith("MyDebit")){
										if(document.getElementById("midStatusEnable" + i).checked){
											$("#cardSchemeDupError" +schName[1]+ " span").html("Duplicate card scheme in form");
											$("#cardSchemeDupError" + schName[1]).show();
											
											$("#cardSchemeDupError" +i+ " span").html("Duplicate card scheme in form");
											$("#cardSchemeDupError" + i).show();
											error = true;
										}
									}
									
								}
								
							}
							if(document.getElementById("midStatusEnable" + i).checked){
								addedCardSchemes.push(currentCardScheme[0].selectedOptions[j].value + service+ "|" + i);
							}
						}
					}
				}
				
				
			}
		}
	}
	var existingMidPlanCode = $("#step1").find(".existingMidNewPlanCode");
	var existingMidNewIppMdr = $("#step1").find(".existingMidNewIppMdr");
	var opts = $("#step1").find("[id^=paymentOption]").not("#paymentOptionMarker");
//	 console.log("found [" + opts.length + "] payment options");
//	if(opts.length <= 0 && existingMidPlanCode.length <= 0) {
//		 console.log("found2 [" + opts.length + "] payment options")
//		return false;
//	}
	
	var existingMidPlanCodeList = [];
	var existingMidPlanCodeMap = {};
	existingMidPlanCode.each(function(index) {
		var existingMidPlanCodeValue = $(this).val();
		var existingMidPlanCodeErrorMsgDiv = $(this).attr('name');
		existingMidPlanCodeErrorMsgDiv = 'planCodeError' + existingMidPlanCodeErrorMsgDiv.substring(existingMidPlanCodeErrorMsgDiv.length-3, existingMidPlanCodeErrorMsgDiv.length);
		thisHideError("#" + existingMidPlanCodeErrorMsgDiv);
		
		if(existingMidPlanCodeValue == 'Select One'){
			thisShowError("#" + existingMidPlanCodeErrorMsgDiv, error_select_planCode);
			error = true;
		}else{
			
			existingMidPlanCodeList.push(existingMidPlanCodeValue);
			existingMidPlanCodeMap[existingMidPlanCodeValue] = existingMidPlanCodeErrorMsgDiv;
			
		}
	});
	
	existingMidNewIppMdr.each(function(index) {
		var ippMdrValue = $(this).val();
		var ippMdrErrorMsgDiv = $(this).attr('id');
		ippMdrErrorMsgDiv = '#ippMdrError' + ippMdrErrorMsgDiv.substring(6, ippMdrErrorMsgDiv.length);
		
		if (!successValidateField(ippMdrValue, regex_mdr, ippMdrErrorMsgDiv, error_mdr)) {
			error = true;
		}
		
	});
	
	var addedPlanCodeList = [];
	var initialPlanCodeOccurenceMap = {};

	// start: checking host swing duplicates
	var existingHostSwingInputs = $("#step1 #hostSwingPriority");
	var allHostSwingObject = {}

	for (var j = 0; j < existingHostSwingInputs.length; j++) {
		allHostSwingObject[existingHostSwingInputs[j].name] = existingHostSwingInputs[j].value
	}

	// clear previous error validation
	Object.entries(allHostSwingObject).forEach(([key, value]) => {
		$("#"+ key + "Error").hide();
	});

//console.log([key, value]);

	Object.entries(allHostSwingObject).forEach(([outerKey, outerValue]) => {
		Object.entries(allHostSwingObject).forEach(([innerKey, innerValue]) => {
			if (innerKey != outerKey && innerValue == outerValue && innerValue !== '') {
				$("#"+ innerKey + "Error span").html("Duplicate Host Swing Priority in form");
				$("#"+ innerKey + "Error").show();
				error = true;
			}
			
			if(innerValue != "" && $('#isRetailEnabled' +innerValue).val() == 'true'){
				if (invalidFormat(innerValue, regex_hostSwingPriority)){
					thisShowError( "#"+ innerKey + "Error", error_hostSwingPriority);
					error = true;
				}
			}
		});
	});
	// end: checking host swing duplicates


	opts.each(function(index) { 
		// console.log("validating payment option at index : [" + index + "]");
		// get element index in form
		// var ind = this.id.slice(-1);
		var ind = this.id.match(/\d+/g).map(Number);
		// mid - format
		var midInput = $(this).find("#mid");
		var mid = midInput.val();
		var hostSwingPriorityInput = $(this).find("#hostSwingPriority");
		var hostSwingPriority = hostSwingPriorityInput.val();

		var retailCheckbox=$(this).find("#retailCheckbox");
		var myDebitCheckbox=$(this).find("#myDebitCheckbox");
		var ippCheckbox=$(this).find("#ippCheckbox");
		var qrCheckbox=$(this).find("#qrCheckbox");
		var memberCheckbox = $(this).find("#memberCheckbox");
		var fasspayWalletCheckbox=$(this).find("#fasspayWalletCheckbox");
		var tpaCheckbox = $(this).find("#tpaCheckbox");
		var cashOutCheckbox = $(this).find("#cashOutCheckbox");
		var preAuthCheckbox = $(this).find("#preAuthCheckbox");
		var amexCheckbox = $(this).find("#amexCheckbox");
/*		var jcbCheckbox = $(this).find("#jcbCheckbox");
		var upiCheckbox = $(this).find("#upiCheckbox");*/
		
		var mid_regex = regex_mid;
		var isMbbAmex = isMbbAmexCardScheme($(this).find("[id^=cardScheme]"), $(this).find("#serviceProvider").val().toUpperCase());
		if (isMbbAmex) {
			mid_regex = regex_mid_mbb_amex;
		}
		
		if (!successValidateField(mid, mid_regex, "#mid" + ind + "Error", error_mid)) {
			error = true;
		}

		if (retailCheckbox.is(':checked')) {
			if (invalidFormat(hostSwingPriority,regex_hostSwingPriority)){
				thisShowError( "#hostSwingPriority" + ind + "Error", error_hostSwingPriority);
				error = true;
			}
		}

		var serviceInput = $(this).find("#serviceProvider");
		var service = serviceInput.val(); 
		var serviceText = serviceInput.find('option:selected').text(); //Change to retrieve text instead of value
		
		var serviceList = $(this).find("#serviceProvider").not(serviceInput);
			
		var allMidInputs = $("#step1 [id^=paymentOption] #mid");
		var allSPInputs = $("#step1 [id^=paymentOption] #serviceProvider");
		var allMidValues = [];
		var exitingMidInputs = $("#step1 [id^=midPass]");
		var existingSPInputs = $("#step1 [id^=serviceProviderPass]");
		
		for (var j = 0; j < exitingMidInputs.length; j++) {
			allMidValues.push(exitingMidInputs[j].innerHTML + "|" + existingSPInputs[j].innerHTML);
		}
		
		for (var k = 0; k <= allMidInputs.length; k++) {
			if(typeof allMidInputs[k] != 'undefined'){
				//allMidValues.push(allMidInputs[k].value + "|" + allSPInputs[k].value);
				//To prevent added self element data to filter & change service provider to text in order to check with existing value
				if(mid != allMidInputs[k].value && serviceText != allSPInputs[k].options[allSPInputs[k].selectedIndex].text){
					allMidValues.push(allMidInputs[k].value + "|" + allSPInputs[k].options[allSPInputs[k].selectedIndex].text);
				}
			}
		}
		
		for (var i = 0; i < allMidValues.length; i++) {
			var theMid = allMidValues[i].split('|');
			if(i != ind && mid == theMid[0] && serviceText == theMid[1]){
				$("#mid" + ind + "Error span").html("Duplicate MID in form");
				$("#mid" + ind + "Error").show();
				$("#serviceProvider" + ind + "Error span").html("Duplicate service provider in form");
				$("#serviceProvider" + ind + "Error").show();
				error = true;
			}
		}

		
//		var serviceList = opts.find("#serviceProvider").not(serviceInput);
//		serviceList.each(function(index) { 
//			if(service == $(this).val()) {
//				$("#serviceProvider" + ind + "Error span").html("Duplicate service provider in form");
//				$("#serviceProvider" + ind + "Error").show();
//				error = true;
//			}
//		});
//		
//		if($.inArray(service, existingServiceList) > -1){ 
//			$("#serviceProvider" + ind + "Error span").html("Duplicate service provider in form");
//			$("#serviceProvider" + ind + "Error").show();
//			error = true;
//		}
		
		//dba
		var dbaInput = $(this).find("#dba");
		var dba = dbaInput.val();
		if(!successValidateField(dba, regex_businessShortName, "#dba" + ind + "Error", error_dba)) {
			error = true;
		}
			
//		if($(retailCheckbox).is(":checked") || $(qrCheckbox).is(":checked") || $(ippCheckbox).is(":checked")){ 	
		if($(retailCheckbox).is(":checked") 
			|| $(ippCheckbox).is(":checked")
			|| $(myDebitCheckbox).is(":checked") 
			|| $(tpaCheckbox).is(":checked") 
			|| $(cashOutCheckbox).is(":checked") 
			|| $(preAuthCheckbox).is(":checked") 
			|| $(amexCheckbox).is(":checked")
/*			|| $(jcbCheckbox).is(":checked")
			|| $(upiCheckbox).is(":checked")*/
		){ 
			//use this method when validate in payment option
			var cardScheme =  $(this).find("[id^=cardScheme]").not("#cardSchemeSetting"+ ind).not("#cardScheme_chosen");
			if(cardScheme[0].selectedOptions.length == 0){
				thisShowError("#midCardScheme"+ ind +"Error", "Please choose one card scheme");
				error = true;
			}else{
				thisHideError("#midCardScheme"+ ind +"Error");			
			}
			
			var currentCardScheme = $(this).find("[id^=cardScheme]").not("#cardSchemeSetting"+ ind).not("#cardScheme_chosen");
			for(var t = 0 ; t < currentCardScheme[0].selectedOptions.length ; t++){
					if($(ippCheckbox).is(":checked")){
						//Check Duplicate Card Scheme for IPP
						if (addedCardSchemesIPP.length == 0) {
							addedCardSchemesIPP.push(cardScheme[0].selectedOptions[t].value + service + "|" + ind + "|" + mid);
						}
						else {
							
							var valToUse = "";
								
							var tempCard = cardScheme[0].selectedOptions[t].value.match(/[a-zA-Z]+/g);
							for(var w=0; w<tempCard.length; w++){
								if(w == 0){
									valToUse += tempCard[w];
								}
								else{
									valToUse += "_" + tempCard[w];
								}
							}
							
							for(var r=0; r<addedCardSchemesIPP.length; r++){
								var schName = addedCardSchemesIPP[r].split("|");
								var storedMid = schName.length >= 3 ? schName[2] : existingMidList[parseInt(schName[1])];
								//Check duplicate card scheme, added replace empty space with _ due to value having empty space
								if(schName[0].replaceAll(' ', '_').slice(0, -3) == valToUse && storedMid === mid){

									$("#cardSchemeDupError" +schName[1]+ " span").html("Duplicate card scheme in form");
									$("#cardSchemeDupError" + schName[1]).show();
									$("#cardSchemeDupError" +ind+ " span").html("Duplicate card scheme in form");
									$("#cardSchemeDupError" + ind).show();
									error = true;
		
								}
							}
							addedCardSchemesIPP.push(cardScheme[0].selectedOptions[t].value + service + "|" + ind + "|" + mid);
						}
					}else{
			
						if(addedCardSchemes.length == 0){
							addedCardSchemes.push(cardScheme[0].selectedOptions[t].value + service + "|" + ind + "|" + mid);
						}
						else{
							var valToUse = "";
								
							var tempCard = cardScheme[0].selectedOptions[t].value.match(/[a-zA-Z]+/g);
							for(var w=0; w<tempCard.length; w++){
								if(w == 0){
									valToUse += tempCard[w];
								}
								else{
									valToUse += "_" + tempCard[w];
								}
							}

							for(var r=0; r<addedCardSchemes.length; r++){
								var schName = addedCardSchemes[r].split("|");
								var storedMid = schName.length >= 3 ? schName[2] : existingMidList[parseInt(schName[1])];
								var isMatch = (schName[0].match("GP") !== null && service == "GPO") || (schName[0].match("ACS") !== null && service == "ACS");
								if (!isMatch && schName[0].slice(0, -3) == valToUse && storedMid === mid) {
									if(!schName[0].startsWith("MyDebit")){
										$("#cardSchemeDupError" +schName[1]+ " span").html("Duplicate card scheme in form");
										$("#cardSchemeDupError" + schName[1]).show();

										$("#cardSchemeDupError" +ind+ " span").html("Duplicate card scheme in form");
										$("#cardSchemeDupError" + ind).show();
										error = true;
									}
								}
							}
							addedCardSchemes.push(valToUse + service + "|" + ind + "|" + mid);
						}
					}
			}
		}
		
		var fasspayQRCheckbox=$(this).find("#fasspayQRCheckbox");
		var alipayQRCheckbox=$(this).find("#alipayQRCheckbox");
		var boostQRCheckbox=$(this).find("#boostQRCheckbox");
		var grabpayQRCheckbox=$(this).find("#grabpayQRCheckbox");
		var maybankQRCheckbox=$(this).find("#maybankQRCheckbox");
		var mcashQRCheckbox=$(this).find("#mcashQRCheckbox");
//		var netspayQRCheckbox=$(this).find("#netspayQRCheckbox");
		var tngQRCheckbox=$(this).find("#tngQRCheckbox");
		var unionpayQRCheckbox=$(this).find("#unionpayQRCheckbox");
		var vcashQRCheckbox=$(this).find("#vcashQRCheckbox");
		var shopeepayQRCheckbox=$(this).find("#shopeepayQRCheckbox");
		var wechatpaymyQRCheckbox=$(this).find("#wechatpaymyQRCheckbox");
		var wechatpaycnQRCheckbox=$(this).find("#wechatpaycnQRCheckbox");
		var duitNowQRCheckbox = $(this).find("#duitNowQRCheckbox");

		if(!$(retailCheckbox).is(":checked") 
			&& !$(qrCheckbox).is(":checked") 
			&& !$(fasspayWalletCheckbox).is(":checked") 
			&& !$(memberCheckbox).is(":checked") 
			&& !$(ippCheckbox).is(":checked")
			&& !$(tpaCheckbox).is(":checked") 
			&& !$(cashOutCheckbox).is(":checked") 
			&& !$(preAuthCheckbox).is(":checked") 
			&& !$(myDebitCheckbox).is(":checked")
			&& !$(amexCheckbox).is(":checked")
/*			&& !$(jcbCheckbox).is(":checked")
			&& !$(upiCheckbox).is(":checked")*/)
		{
			$("#midPaymentTypeError" + ind + " span").html("Invalid payment type");
			$("#midPaymentTypeError" + ind).show();
			error = true;
		}

		if($(fasspayWalletCheckbox).is(":checked")){
			if( !fasspayQRCheckbox.is(":checked")
				&& !alipayQRCheckbox.is(":checked")
				&& !boostQRCheckbox.is(":checked")
				&& !grabpayQRCheckbox.is(":checked")
				&& !maybankQRCheckbox.is(":checked")
				&& !mcashQRCheckbox.is(":checked")
//				&& !netspayQRCheckbox.is(":checked")
				&& !tngQRCheckbox.is(":checked")
				&& !unionpayQRCheckbox.is(":checked")
				&& !vcashQRCheckbox.is(":checked")
				&& !shopeepayQRCheckbox.is(":checked")
				&& !wechatpaymyQRCheckbox.is(":checked")
				&& !duitNowQRCheckbox.is(":checked")
				&& !wechatpaycnQRCheckbox.is(":checked"))
			{		
				$("#midPaymentTypeError" + ind + " span").html("Please choose one payment type");
				$("#midPaymentTypeError" + ind).show();
				error = true;
			}
		}
		
		
	});	
	
	// here to validate in editCompany step1 for presence of cardscheme on certain payment type
	var existingMidLength = $("#existingMidList").val();
	for(var i = 0 ; i < existingMidLength ; i++){
		if ($('#isRetailEnabled' + i).val() == 'true' 
			|| $('#isIPPEnabled' + i).val() == 'true'
			|| $('#isMyDebitEnabled' + i).val() == 'true'
			|| $('#isTpaServiceProvider' + i).val() == 'true') {
			var cardScheme =  $("#step1").find("[id^=cardScheme"+i+"]").not("#cardSchemeSetting").not("#cardScheme_chosen");
			if(cardScheme.val() == null){
				error = true;
				midCardScheme1Error;
				thisShowError("#midCardScheme"+ i +"Error", "Please choose one card scheme");
			}
		}
	}
	return error;
}

/**
 * Render payment options to the confirmation screen
 */
function renderPaymentOption() {
	// console.log("rendering payment option to review screen...");
	var opts = $("#step1").find(".paymentOption");
	// console.log("found [" + opts.length + "] payment options");
	// clear any existing list
	var existing = $("#step2").find("[id ^= paymentOptionReview]").not("[id = paymentOptionReviewMarker]");
	// console.log("found [" + existing.length + "] existing payment options");
	$(existing).each(function(index) {
		$(existing[index]).remove();
	});
	// loop through the list
	
	
	var counter = 0;
	opts.each(function(index) {
		var opt = $(this);
		// console.log("rendering index : [" + index + "]");
		// get element index in form
		// var ind = this.id.slice(-1);
		var ind = this.id.match(/\d+/g).map(Number);
		// console.log("element index in form : [" + ind + "]");
		// clone payment option review template
		var newDiv = $('#paymentOptionReview').clone();
		newDiv.attr("id","paymentOptionReview" + index);
		// populate form data to the new div
		newDiv.find("#midPass").html($(this).find("#mid").val());
		
		//Mid Status
		if($(this).find("#midStatusEnable" + ind).is(":checked")){
			newDiv.find("#statusPass").html("<span style='color:green;'>Enabled</span>");
		}else if($(this).find("#midStatusDisable" + ind).is(":checked")){
			newDiv.find("#statusPass").html("<span style='color:red;'>Disabled</span>");
		}
		
		//Pre-Auth Type			
		if($(this).find("#preAuthTypeEnable" + ind).is(":checked")){
			newDiv.find("#preAuthTypePass").html("<span>Card Present Completion</span>");
		}else if($(this).find("#preAuthTypeDisable" + ind).is(":checked")){
			newDiv.find("#preAuthTypePass").html("<span>Card Not Present Completion</span>");
		}
		//service provider
		var serviceProvider = document.getElementById('selectserviceProvider'+ind).innerHTML;
		newDiv.find("#serviceProviderPass").html(serviceProvider);

		//hostSwingPriority
		if($(this).find("#retailCheckbox").is(":checked") ) {
			newDiv.find("#hostSwingPriorityReview").show();
			newDiv.find("#hostSwingPriorityPass").html($(this).find("#hostSwingPriority").val());
		} else {
			var hostSwingPriority = $(this).find("#hostSwingPriority");
			hostSwingPriority.val("");
		}
		
		//Payment Type
		if($(this).find("#retailCheckbox").is(":checked") || $(this).find("#ippCheckbox").is(":checked")  || $(this).find("#myDebitCheckbox").is(":checked")
		|| $(this).find("#preAuthCheckbox").is(":checked")){
			//Card Scheme
			var cardScheme = $(this).find("[id^=cardScheme]").not("#cardSchemeSetting"+ind).not("#cardScheme_chosen").not("#cardSchemeSetting");		
			
			var cardSchemeString = $(this).find("#cardSchemeString");
			cardSchemeString.val("");		
			
			var cardList = $(this).find("[id^=cvmCardLabel_]");
			var cvmList = $(this).find("[id^=cvmLimit"+ind+"_]");
			var cvmDisplay = "";
			var cardDisplay = "";

			for(var i = 0 ; i < cardList.length ; i ++){
				if(cvmDisplay != ""){ //cvmList[i].value
					cvmDisplay = cvmDisplay + "<br>" + cardList[i].innerHTML + " = " + cvmList[i].defaultValue;
					cardDisplay = cardDisplay + ", " + cardList[i].innerHTML;
				}else{
					cvmDisplay = cardList[i].innerHTML + " = " + cvmList[i].defaultValue;
					cardDisplay = cardList[i].innerHTML;
				}
			}		

			newDiv.find("#cardSchemePass").html(cardDisplay);
			
			var cardSchemeFinal = "";

			for(var j=0 ; j < cardScheme.val().length ; j++){
				var cardSchemeLimit = cardScheme.val()[j].split('_');
				cardSchemeFinal += cardSchemeLimit[0] + "_" + cardSchemeLimit[1].replace(/\ /g, '_') + ",";
			}
			cardSchemeFinal = cardSchemeFinal.slice(0,-1);
			cardSchemeString.val(cardSchemeFinal);
			
		
		
		
			newDiv.find("#paymentTypePass").html("Retail");
			newDiv.find("#fasspayWalletOptionReview").hide();
		} 

		if($(this).find("#qrCheckbox").is(":checked")){
			newDiv.find("#paymentTypePass").html("QR");
			newDiv.find("#fasspayWalletOptionReview").hide();
			newDiv.find("#cardSchemeSettingReview").hide();
		}
		
		if($(this).find("#ippCheckbox").is(":checked")){
			//Card Scheme
			var cardScheme = $(this).find("[id^=cardScheme]").not("#cardSchemeSetting"+ind).not("#cardScheme_chosen").not("#cardSchemeSetting");		
			
			var cardSchemeString = $(this).find("#cardSchemeString");
			cardSchemeString.val("");		
			
			var cardList = $(this).find("[id^=cvmCardLabel_]");
			var cvmList = $(this).find("[id^=cvmLimit"+ind+"_]");
			var cvmDisplay = "";
			var cardDisplay = "";

			for(var i = 0 ; i < cardList.length ; i ++){
				if(cvmDisplay != ""){ //cvmList[i].value
					cvmDisplay = cvmDisplay + "<br>" + cardList[i].innerHTML + " = " + cvmList[i].defaultValue;
					cardDisplay = cardDisplay + ", " + cardList[i].innerHTML;
				}else{
					cvmDisplay = cardList[i].innerHTML + " = " + cvmList[i].defaultValue;
					cardDisplay = cardList[i].innerHTML;
				}
			}		

			newDiv.find("#cardSchemePass").html(cardDisplay);
			
			var cardSchemeFinal = "";

			for(var j=0 ; j < cardScheme.val().length ; j++){
				var cardSchemeLimit = cardScheme.val()[j].split('_');
				cardSchemeFinal += cardSchemeLimit[0] + "_" + cardSchemeLimit[1].replace(/\ /g, '_') + ",";
			}
			cardSchemeFinal = cardSchemeFinal.slice(0,-1);
			cardSchemeString.val(cardSchemeFinal);
		
		
			newDiv.find("#paymentTypePass").html("IPP");
			newDiv.find("#fasspayWalletOptionReview").hide();
			
			var ippOpts = $(this).find(".ippPlanTemplate");
			
			ippOpts.each(function(planCodeIndex) {
				var ippPlanDiv = $('#ippPlanPass').clone();
				
				var cnt = $(this).find("#planCodeMap" + ind).val();
				var selectVal = $('#planCode'+ind+'-'+cnt).val();
				var statusVal;
				var mdrVal;
				if($(this).find("#ippStatusEnable" + ind + "-" + cnt).is(":checked")){
					statusVal = "<span style='padding-left:100px;color:green;'>Enabled</span>";
					mdrVal = "<span style='padding-left:100px;'>" + $('#ippMdr'+ind+'-'+cnt).val() + "&nbsp%</span>";
				}else if($(this).find("#ippStatusDisable" + ind + "-" + cnt).is(":checked")){
					statusVal = "<span style='padding-left:100px;color:red;'>Disabled</span>";
					mdrVal = "<span style='padding-left:95px;'>"+$('#ippMdr'+ind+'-'+cnt).val()+"&nbsp%</span>";
				}
				
				if(planCodeIndex > 0){
					ippPlanDiv.html(selectVal + statusVal + mdrVal);
					newDiv.find("#ippPlanReviewMarker").before(ippPlanDiv);
				}else{
					newDiv.find("#ippPlanPass").html(selectVal + statusVal + mdrVal);
				}				
			});	
			
			newDiv.find("#ippPlanTemplateReview").show();
		}
		
		if($(this).find("#retailCheckbox").is(":checked") && $(this).find("#qrCheckbox").is(":checked")){
			newDiv.find("#paymentTypePass").html("Retail & QR");
			newDiv.find("#fasspayWalletOptionReview").hide();
			newDiv.find("#cardSchemeSettingReview").show();
		}
		
		if($(this).find("#myDebitCheckbox").is(":checked")){
			newDiv.find("#paymentTypePass").html("MyDebit");
			newDiv.find("#fasspayWalletOptionReview").hide();
		}
		
		if($(this).find("#retailCheckbox").is(":checked") && $(this).find("#myDebitCheckbox").is(":checked")){
			newDiv.find("#paymentTypePass").html("Retail & MyDebit");
			newDiv.find("#fasspayWalletOptionReview").hide();
			newDiv.find("#cardSchemeSettingReview").show();
		}

		if($(this).find("#preAuthCheckbox").is(":checked") ){
			newDiv.find("#preAuthTypeReview").removeClass("hidden");
			newDiv.find("#paymentTypePass").html("PreAuth");
			newDiv.find("#fasspayWalletOptionReview").hide();
			newDiv.find("#cardSchemeSettingReview").show();
		}
		if (serviceProvider === "TPA") {
			let paymentTypePassDisplayString = "";
			if ($(this).find("#tpaCheckbox").is(":checked")) {
				concatString("TPA");
			}
			if ($(this).find("#cashOutCheckbox").is(":checked")) {
				concatString("CashOut");
			}
			if ($(this).find("#preAuthCheckbox").is(":checked")) {
				concatString("PreAuth");
			}
			function concatString(inputString) {
				if (paymentTypePassDisplayString.length === 0) {
					paymentTypePassDisplayString = inputString;
				} else {
					paymentTypePassDisplayString += ", " + inputString;
				}
			}
			newDiv.find("#paymentTypePass").html(paymentTypePassDisplayString);
			newDiv.find("#fasspayWalletOptionReview").hide();

			//Card Scheme
			let cardSchemeString = $(this).find("#cardSchemeString");
			//console.log(cardSchemeString);
			cardSchemeString.val("");

			let cardList = $(this).find("[id^=cvmCardLabel_]");
			let cvmList = $(this).find("[id^=cvmLimit" + ind + "_]");
			let cvmDisplay = "";
			let cardDisplay = "";

			for (let c = 0; c < cardList.length; c++) {
				if (cvmDisplay != "") { //cvmList[i].value
					cvmDisplay = cvmDisplay + "<br>" + cardList[c].innerHTML + " = " + cvmList[c].defaultValue;
					cardDisplay = cardDisplay + ", " + cardList[c].innerHTML;
				} else {
					cvmDisplay = cardList[c].innerHTML + " = " + cvmList[c].defaultValue;
					cardDisplay = cardList[c].innerHTML;
				}
			}
			//console.log(cvmDisplay);
			//console.log(cardDisplay);

			newDiv.find("#cardSchemePass").html(cardDisplay);

			let cardSchemeStringFinal = "";
			let cardSchemeArr = $(this).find("[id^=cardScheme]")
				.not("#cardSchemeSetting" + ind)
				.not("#cardScheme_chosen")
				.not("#cardSchemeSetting");

			for(const cardSchemePairs of cardSchemeArr.val()){
				//console.log("xx::"+cardSchemePairs);
				let cardSchemePair = cardSchemePairs.split('_');
				//console.log("xx::"+cardSchemePair);
				cardSchemeStringFinal += cardSchemePair[0] + "_" + cardSchemePair[1].replace(/\ /g, '_') + ",";
				//console.log("xx::"+cardSchemeStringFinal);
			}

			cardSchemeStringFinal = cardSchemeStringFinal.slice(0, -1);
			cardSchemeString.val(cardSchemeStringFinal);
		}

		if($(this).find("#memberCheckbox").is(":checked")){
			newDiv.find("#paymentTypePass").html("Member Info");
			newDiv.find("#fasspayWalletOptionReview").hide();
			newDiv.find("#cardSchemeSettingReview").hide();
		}
		
		if($(this).find("#fasspayWalletCheckbox").is(":checked")){
			newDiv.find("#paymentTypePass").html("Fasspay Wallet");
			newDiv.find("#cardSchemeSettingReview").hide();
			
			if ($(this).find("#fasspayQRCheckbox").is(":checked")){
				newDiv.find("#fasspayQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#fasspayQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#alipayQRCheckbox").is(":checked")){
				newDiv.find("#alipayQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#alipayQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#boostQRCheckbox").is(":checked")){
				newDiv.find("#boostQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#boostQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#grabpayQRCheckbox").is(":checked")){
				newDiv.find("#grabpayQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#grabpayQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#maybankQRCheckbox").is(":checked")){
				newDiv.find("#maybankQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#maybankQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#mcashQRCheckbox").is(":checked")){
				newDiv.find("#mcashQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#mcashQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
//			
//			if ($(this).find("#netspayQRCheckbox").is(":checked")){
//				newDiv.find("#netspayQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
//			}else{
//				newDiv.find("#netspayQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
//			}
//			
			if ($(this).find("#tngQRCheckbox").is(":checked")){
				newDiv.find("#tngQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#tngQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#unionpayQRCheckbox").is(":checked")){
				newDiv.find("#unionpayQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#unionpayQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#vcashQRCheckbox").is(":checked")){
				newDiv.find("#vcashQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#vcashQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#shopeepayQRCheckbox").is(":checked")){
				newDiv.find("#shopeepayQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#shopeepayQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#wechatpaymyQRCheckbox").is(":checked")){
				newDiv.find("#wechatpayMYQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#wechatpayMYQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#wechatpaycnQRCheckbox").is(":checked")){
				newDiv.find("#wechatpayCNQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#wechatpayCNQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#duitNowQRCheckbox").is(":checked")) {
				newDiv.find("#duitNowQRSelection").html(imgTickHtml);
			} else {
				newDiv.find("#duitNowQRSelection").html(imgCrossHtml);
			}
		}
		
		//Maybank's Specifics
		if(serviceProvider === "Maybank" && !$(this).find("#retailCheckbox").is(":checked")){
			
			newDiv.find("#fasspayWalletOptionReview").hide();			
			//Card Scheme
			var cardScheme = $(this).find("[id^=cardScheme]").not("#cardSchemeSetting"+ind).not("#cardScheme_chosen").not("#cardSchemeSetting");		
			
			var cardSchemeString = $(this).find("#cardSchemeString");
			cardSchemeString.val("");			
			var cardList = $(this).find("[id^=cvmCardLabel_]");
			var cvmList = $(this).find("[id^=cvmLimit"+ind+"_]");
			var cvmDisplay = "";
			var cardDisplay = "";

			for(var i = 0 ; i < cardList.length ; i ++){
				if(cvmDisplay != ""){ //cvmList[i].value
					cvmDisplay = cvmDisplay + "<br>" + cardList[i].innerHTML + " = " + cvmList[i].defaultValue;
					cardDisplay = cardDisplay + ", " + cardList[i].innerHTML;
				}else{
					cvmDisplay = cardList[i].innerHTML + " = " + cvmList[i].defaultValue;
					cardDisplay = cardList[i].innerHTML;
				}
			}		

			newDiv.find("#cardSchemePass").html(cardDisplay);			
			var cardSchemeFinal = "";
			
			for(var j=0 ; j < cardScheme.val().length ; j++){
				var cardSchemeLimit = cardScheme.val()[j].split('_');
				cardSchemeFinal += cardSchemeLimit[0] + "_" + cardSchemeLimit[1].replace(/\ /g, '_') + ",";
			}
			cardSchemeFinal = cardSchemeFinal.slice(0,-1);
			cardSchemeString.val(cardSchemeFinal);
			
			if($(this).find("#amexCheckbox").is(":checked") && $(this).find("#jcbCheckbox").is(":checked") && $(this).find("#upiCheckbox").is(":checked")){
				newDiv.find("#paymentTypePass").html(cardDisplay);				
			}else{				
				const paymentTypeMBB = 
				{
				"amexCheckbox":"AMEX",
				"jcbCheckbox":"JCB",
				"upiCheckbox":"UPI"	
				};				
				
				let paymentType = "";
			
				for (const [key, value] of Object.entries(paymentTypeMBB)) {
					if($(this).find("#"+key).is(":checked")){
					console.log(value+" is selected!");
						if(paymentType === ""){
							paymentType = paymentType + value;
						}else{
							paymentType = paymentType + ", "+ value;							
						}
					}
				}
				newDiv.find("#paymentTypePass").html(paymentType);
				paymentType = "";		
			}		
		}
		
		// display the div
		newDiv.show().css("display","block");
		// append div to marker/index
		if(counter == 0) {
			$("#paymentOptionReviewMarker").after(newDiv);
		} else {
			$("#paymentOptionReview" + (counter - 1)).after(newDiv);
		}
		// increment counter
		counter = counter + 1;
	});
}

function renderPaymentOptionEditCompany() {
	//console.log("rendering payment option to review screen...");
	var opts = $("#step1").find(".paymentOption");
	// console.log("found [" + opts.length + "] payment options");
	// clear any existing list
	var existing = $("#step2").find("[id ^= paymentOptionReview]").not("[id = paymentOptionReviewMarker]");
	// console.log("found [" + existing.length + "] existing payment options");
	$(existing).each(function(index) {
		$(existing[index]).remove();
	});
	// loop through the list
	var counter = 0;
	opts.each(function(index) {
		var opt = $(this);
		// console.log("rendering index : [" + index + "]");
		// get element index in form
		// var ind = this.id.slice(-1);
		var ind = this.id.match(/\d+/g).map(Number);
		// console.log("element index in form : [" + ind + "]");
		// clone payment option review template
		var newDiv = $('#paymentOptionReview').clone();
		newDiv.attr("id","paymentOptionReview" + index);
		// populate form data to the new div
		newDiv.find("#midPass").html($(this).find("#mid").val());
		newDiv.find("#dbaPass").html($(this).find("#dba").val());
		
		//Mid Status
		if($(this).find("#midStatusEnable" + ind).is(":checked")){
			newDiv.find("#statusPass").html("<span style='color:green;'>Enabled</span>");
		}else if($(this).find("#midStatusDisable" + ind).is(":checked")){
			newDiv.find("#statusPass").html("<span style='color:red;'>Disabled</span>");
		}
		
		//Pre-Auth Type			
		if($(this).find("#preAuthTypeEnable" + ind).is(":checked")){
			newDiv.find("#preAuthTypePass").html("<span>Card Present Completion</span>");
		}else if($(this).find("#preAuthTypeDisable" + ind).is(":checked")){
			newDiv.find("#preAuthTypePass").html("<span>Card Not Present Completion</span>");
		}
		
		//service provider
		var serviceProvider = document.getElementById('selectserviceProvider'+ind).innerHTML;
		newDiv.find("#serviceProviderPass").html(serviceProvider);
		
		//hostSwingPriority
		if($(this).find("#retailCheckbox").is(":checked") ) {
			newDiv.find("#hostSwingPriorityReview").show();
			newDiv.find("#hostSwingPriorityPass").html($(this).find("#hostSwingPriority").val());
		} else {
			var hostSwingPriority = $(this).find("#hostSwingPriority");
			hostSwingPriority.val("");
		}
			
		if($(this).find("#retailCheckbox").is(":checked") || $(this).find("#ippCheckbox").is(":checked") || $(this).find("#myDebitCheckbox").is(":checked")
		|| $(this).find("#preAuthCheckbox").is(":checked")){ 
			var cardScheme = $(this).find("[id^=cardScheme]").not("#cardSchemeSetting"+ind).not("#cardScheme_chosen").not("#cardSchemeString");		

			var cardSchemeString = $(this).find("#cardSchemeString");
			cardSchemeString.val("");		
			
			var cardList = $(this).find("[id^=cvmCardLabel_]");
			var cvmList = $(this).find("[id^=cvmLimit"+ind+"_]");
			var cvmDisplay = "";
			var cardDisplay = "";
			for(var i = 0 ; i < cardList.length ; i ++){
				if(cvmDisplay != ""){ //cvmList[i].value
					cvmDisplay = cvmDisplay + "<br>" + cardList[i].innerHTML + " = " + cvmList[i].defaultValue;
					cardDisplay = cardDisplay + ", " + cardList[i].innerHTML;
				}else{
					cvmDisplay = cardList[i].innerHTML + " = " + cvmList[i].defaultValue;
					cardDisplay = cardList[i].innerHTML;
				}
			}		

			newDiv.find("#cardSchemePass").html(cardDisplay);
			
			var cardSchemeFinal = "";
			
			for(var j=0 ; j < cardScheme.val().length ; j++){
				var cardSchemeLimit = cardScheme.val()[j].split('_');
				cardSchemeFinal += cardSchemeLimit[0] + "_" + cardSchemeLimit[1].replace(/\ /g, '_') + ",";
			}
			cardSchemeFinal = cardSchemeFinal.slice(0,-1);
			cardSchemeString.val(cardSchemeFinal);
		}
		
//		//Payment Type
		if($(this).find("#retailCheckbox").is(":checked")){
			newDiv.find("#paymentTypePass").html("Retail");
			newDiv.find("#fasspayWalletOptionReview").hide();
		}
		
		if($(this).find("#memberCheckbox").is(":checked")){
			newDiv.find("#paymentTypePass").html("Member Info");
			newDiv.find("#cardSchemeSettingReview").hide();
			newDiv.find("#fasspayWalletOptionReview").hide();
		}
		
		if($(this).find("#qrCheckbox").is(":checked")){
			newDiv.find("#paymentTypePass").html("QR");
			newDiv.find("#cardSchemeSettingReview").hide();
			newDiv.find("#fasspayWalletOptionReview").hide();
		}
		
		if($(this).find("#ippCheckbox").is(":checked")){
			newDiv.find("#paymentTypePass").html("IPP");
			newDiv.find("#fasspayWalletOptionReview").hide();
			
			var ippOpts = $(this).find(".ippPlanTemplate");
			
			ippOpts.each(function(planCodeIndex) {
				var ippPlanDiv = $('#ippPlanPass').clone();
				
				var cnt = $(this).find("#planCodeMap" + ind).val();
				var selectVal = $('#planCode'+ind+'-'+cnt).val();
				var statusVal;
				var mdrVal;
				if($(this).find("#ippStatusEnable" + ind + "-" + cnt).is(":checked")){
					statusVal = "<span style='padding-left:100px;color:green;'>Enabled</span>";
					mdrVal = "<span style='padding-left:100px;'>" + $('#ippMdr'+ind+'-'+cnt).val() + "&nbsp%</span>";
				}else if($(this).find("#ippStatusDisable" + ind + "-" + cnt).is(":checked")){
					statusVal = "<span style='padding-left:100px;color:red;'>Disabled</span>";
					mdrVal = "<span style='padding-left:95px;'>"+$('#ippMdr'+ind+'-'+cnt).val()+"&nbsp%</span>";
				}
				
				if(planCodeIndex > 0){
					ippPlanDiv.html(selectVal + statusVal + mdrVal);
					newDiv.find("#ippPlanReviewMarker").before(ippPlanDiv);
				}else{
					newDiv.find("#ippPlanPass").html(selectVal + statusVal + mdrVal);
				}				
			});	
			
			newDiv.find("#ippPlanTemplateReview").show();
		}
		
		if($(this).find("#retailCheckbox").is(":checked") && $(this).find("#qrCheckbox").is(":checked")){
			newDiv.find("#paymentTypePass").html("Retail & QR");
			newDiv.find("#cardSchemeSettingReview").show();
			newDiv.find("#fasspayWalletOptionReview").hide();
		}
		
		if($(this).find("#myDebitCheckbox").is(":checked")){
			newDiv.find("#paymentTypePass").html("MyDebit");
			newDiv.find("#fasspayWalletOptionReview").hide();
		}
		
		if($(this).find("#retailCheckbox").is(":checked") && $(this).find("#myDebitCheckbox").is(":checked")){
			newDiv.find("#paymentTypePass").html("Retail & MyDebit");
			newDiv.find("#fasspayWalletOptionReview").hide();
			newDiv.find("#cardSchemeSettingReview").show();
		}
		
		if($(this).find("#preAuthCheckbox").is(":checked") ){
			newDiv.find("#preAuthTypeReview").removeClass("hidden");
			newDiv.find("#paymentTypePass").html("PreAuth");
			newDiv.find("#fasspayWalletOptionReview").hide();
			newDiv.find("#cardSchemeSettingReview").show();
		}
		
		if (serviceProvider === "TPA") {
			let paymentTypePassDisplayString = "";
			if ($(this).find("#tpaCheckbox").is(":checked")) {
				concatString("TPA");
			}
			if ($(this).find("#cashOutCheckbox").is(":checked")) {
				concatString("CashOut");
			}
			if ($(this).find("#preAuthCheckbox").is(":checked")) {
				concatString("PreAuth");
			}
			function concatString(inputString) {
				if (paymentTypePassDisplayString.length === 0) {
					paymentTypePassDisplayString = inputString;
				} else {
					paymentTypePassDisplayString += ", " + inputString;
				}
			}
			newDiv.find("#paymentTypePass").html(paymentTypePassDisplayString);
			newDiv.find("#fasspayWalletOptionReview").hide();

			//Card Scheme
			let cardSchemeString = $(this).find("#cardSchemeString");
			//console.log(cardSchemeString);
			cardSchemeString.val("");

			let cardList = $(this).find("[id^=cvmCardLabel_]");
			let cvmList = $(this).find("[id^=cvmLimit" + ind + "_]");
			let cvmDisplay = "";
			let cardDisplay = "";

			for (let c = 0; c < cardList.length; c++) {
				if (cvmDisplay != "") { //cvmList[i].value
					cvmDisplay = cvmDisplay + "<br>" + cardList[c].innerHTML + " = " + cvmList[c].defaultValue;
					cardDisplay = cardDisplay + ", " + cardList[c].innerHTML;
				} else {
					cvmDisplay = cardList[c].innerHTML + " = " + cvmList[c].defaultValue;
					cardDisplay = cardList[c].innerHTML;
				}
			}
			//console.log(cvmDisplay);
			//console.log(cardDisplay);

			newDiv.find("#cardSchemePass").html(cardDisplay);

			let cardSchemeStringFinal = "";
			let cardSchemeArr = $(this).find("[id^=cardScheme]")
				.not("#cardSchemeSetting" + ind)
				.not("#cardScheme_chosen")
				.not("#cardSchemeSetting");

			for(const cardSchemePairs of cardSchemeArr.val()){
				//console.log("xx::"+cardSchemePairs);
				let cardSchemePair = cardSchemePairs.split('_');
				//console.log("xx::"+cardSchemePair);
				cardSchemeStringFinal += cardSchemePair[0] + "_" + cardSchemePair[1].replace(/\ /g, '_') + ",";
				//console.log("xx::"+cardSchemeStringFinal);
			}

			cardSchemeStringFinal = cardSchemeStringFinal.slice(0, -1);
			cardSchemeString.val(cardSchemeStringFinal);
		}

		if($(this).find("#fasspayWalletCheckbox").is(":checked")){
			newDiv.find("#paymentTypePass").html("Fasspay Wallet");
			newDiv.find("#cardSchemeSettingReview").hide();
			
			if ($(this).find("#fasspayQRCheckbox").is(":checked")){
				newDiv.find("#fasspayQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#fasspayQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#alipayQRCheckbox").is(":checked")){
				newDiv.find("#alipayQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#alipayQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#boostQRCheckbox").is(":checked")){
				newDiv.find("#boostQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#boostQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#grabpayQRCheckbox").is(":checked")){
				newDiv.find("#grabpayQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#grabpayQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#maybankQRCheckbox").is(":checked")){
				newDiv.find("#maybankQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#maybankQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#mcashQRCheckbox").is(":checked")){
				newDiv.find("#mcashQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#mcashQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
//			if ($(this).find("#netspayQRCheckbox").is(":checked")){
//				newDiv.find("#netspayQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
//			}else{
//				newDiv.find("#netspayQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
//			}
			
			if ($(this).find("#tngQRCheckbox").is(":checked")){
				newDiv.find("#tngQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#tngQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#unionpayQRCheckbox").is(":checked")){
				newDiv.find("#unionpayQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#unionpayQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#vcashQRCheckbox").is(":checked")){
				newDiv.find("#vcashQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#vcashQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#shopeepayQRCheckbox").is(":checked")){
				newDiv.find("#shopeepayQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#shopeepayQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#wechatpaymyQRCheckbox").is(":checked")){
				newDiv.find("#wechatpayMYQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#wechatpayMYQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}
			
			if ($(this).find("#wechatpaycnQRCheckbox").is(":checked")){
				newDiv.find("#wechatpayCNQRSelection").html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>");
			}else{
				newDiv.find("#wechatpayCNQRSelection").html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>");
			}	
			
			if ($(this).find("#duitNowQRCheckbox").is(":checked")) {
				newDiv.find("#duitNowQRSelection").html(imgTickHtml);
			} else {
				newDiv.find("#duitNowQRSelection").html(imgCrossHtml);
			}
		}
		
		//Maybank's Specifics
		if(serviceProvider === "Maybank" && !$(this).find("#retailCheckbox").is(":checked")){
			newDiv.find("#fasspayWalletOptionReview").hide();			
			//Card Scheme
			var cardScheme = $(this).find("[id^=cardScheme]").not("#cardSchemeSetting"+ind).not("#cardScheme_chosen").not("#cardSchemeSetting");		
			
			var cardSchemeString = $(this).find("#cardSchemeString");
			cardSchemeString.val("");			
			var cardList = $(this).find("[id^=cvmCardLabel_]");
			var cvmList = $(this).find("[id^=cvmLimit"+ind+"_]");
			var cvmDisplay = "";
			var cardDisplay = "";

			for(var i = 0 ; i < cardList.length ; i ++){
				if(cvmDisplay != ""){ //cvmList[i].value
					cvmDisplay = cvmDisplay + "<br>" + cardList[i].innerHTML + " = " + cvmList[i].defaultValue;
					cardDisplay = cardDisplay + ", " + cardList[i].innerHTML;
				}else{
					cvmDisplay = cardList[i].innerHTML + " = " + cvmList[i].defaultValue;
					cardDisplay = cardList[i].innerHTML;
				}
			}		

			newDiv.find("#cardSchemePass").html(cardDisplay);			
			var cardSchemeFinal = "";
			
			for(var j=0 ; j < cardScheme.val().length ; j++){
				var cardSchemeLimit = cardScheme.val()[j].split('_');
				cardSchemeFinal += cardSchemeLimit[0] + "_" + cardSchemeLimit[1].replace(/\ /g, '_') + ",";
			}
			cardSchemeFinal = cardSchemeFinal.slice(0,-1);
			cardSchemeString.val(cardSchemeFinal);
			
			if($(this).find("#amexCheckbox").is(":checked") && $(this).find("#jcbCheckbox").is(":checked") && $(this).find("#upiCheckbox").is(":checked")){
				newDiv.find("#paymentTypePass").html(cardDisplay);				
			}else{				
				const paymentTypeMBB = 
				{
				"amexCheckbox":"AMEX",
				"jcbCheckbox":"JCB",
				"upiCheckbox":"UPI"	
				};				
				
				let paymentType = "";
			
				for (const [key, value] of Object.entries(paymentTypeMBB)) {
					if($(this).find("#"+key).is(":checked")){
					console.log(value+" is selected!");
						if(paymentType === ""){
							paymentType = paymentType + value;
						}else{
							paymentType = paymentType + ", "+ value;							
						}
					}
				}
				newDiv.find("#paymentTypePass").html(paymentType);
				paymentType = "";		
			}		
		}
		
		
		// display the div
		newDiv.show().css("display","block");
		// append div to marker/index
		if(counter == 0) {
			$("#paymentOptionReviewMarker").after(newDiv);
		} else {
			$("#paymentOptionReview" + (counter - 1)).after(newDiv);
		}
		// increment counter
		counter = counter + 1;
	});
}

function renderExistingCardSchemeForEdit(){
		
		var existingMidLength = $("#existingMidList").val();
		
		for(var i = 0 ; i < existingMidLength; i++){
			
			if ($('#isRetailEnabled' + i).val() == 'true' 
				|| $('#isIPPEnabled' + i).val() == 'true'
				|| $('#isMyDebitEnabled' + i).val() == 'true'
				|| $('#isTpaServiceProvider' + i).val() == 'true'
				|| $('#isMbbServiceProvider' + i).val() == 'true'
				|| $('#isPreAuthEnabled' + i).val() == 'true') {
				
				var cardScheme = $('#cardScheme'+i);		
				
				var hiddenMID = $('#hiddenMID' + i).val();
				var cardString = $("#cardSchemeString"+i).val();
				var cardStringList = cardString.split(',');
				cardScheme.val(cardStringList).trigger('chosen:updated');
				$("#cvmEditLabel").show();
				var cvmLimitString = $("#cvmLimitString"+i).val();
				var cvmLimitStringList = cvmLimitString.split(',');
				
				
				//render existing cvm limit
				for(var o = 0 ; o < cardStringList.length ; o++){
					
					var newDiv = $('#cvmSetting'+i).clone();
					newDiv.attr("id", "cvmSetting" + i + "_"+cardStringList[o].replace(/\ /g, '_')); 
					
					var cvmLabel = newDiv.find("#cvmCardLabel");
					
					cvmLabel.attr("id","cvmCardLabel_"+cardStringList[o].replace(/\ /g, '_'));
					var stringToDisplay = cardStringList[o].split("_")
					cvmLabel.html(stringToDisplay[1]);
					
					var cvm = newDiv.find("#cvmLimit"+i);
					cvm.attr("id","cvmLimit"+i+"_"+cardStringList[o].replace(/\ /g, '_'));
					cvm.attr("name","cvmLimit"+i+"_"+cardStringList[o].replace(/\ /g, '_'));
					cvm.val(cvmLimitStringList[o]);				
					
					cvm.on('change',function(e) {
						
						var id = this.id;
						var beforeLotNumber = id.split("cvmLimit");
						var afterLotNumber = beforeLotNumber[1].split("_");
						
						cardScheme = $('#cardScheme'+afterLotNumber);		
						
						var cvmError = false;
						for(var t = 0 ; t < cardScheme.val().length ; t++){	
							var selValText = cardScheme.val()[t].split("_");
							var selectedValText = selValText[0] + "_" + selValText[1].replace(/\ /g, '_');						
							if(!successValidateField($("#cvmLimit"+afterLotNumber[0]+"_"+selectedValText).val(), regex_cvmLimit, "#cvmLimitError", error_cvmLimit)){
								cvmError = true;
							}		
						}
						if(cvmError){
							thisShowError("#cvmLimitError"+afterLotNumber[0], error_cvmLimit);
						}else{						
							thisHideError("#cvmLimitError"+afterLotNumber[0]);
						}	
						$('#scrollBox').css('height', $('#step1').height());	
					});
				
					$("#cvmMarker"+i).before(newDiv);				
				}
				//render new select cvm limit
				cardScheme.chosen().on('change',function(e, params){
				var id = this.id;
				var lotNumber = id.split("cardScheme");
				
				for(var i = 0; i<=existingMidLength; i++){
					thisHideError("#cardSchemeDupError"+i);
				}
				
				if(this.selectedOptions.length == 0){
					$("#cvmEditLabel"+lotNumber[1]).hide();
					thisShowError("#midCardScheme"+lotNumber[1]+"Error", "Please choose one card scheme");
					thisHideError("#cvmLimitError"+lotNumber[1]);
				}else{
					$("#cvmEditLabel"+lotNumber[1]).show();
					thisHideError("#midCardScheme"+lotNumber[1]+"Error");			
				}
				//params.selected , params.deselected
				
				var initialVal = params.selected;
				var initialDeVal = params.deselected;
			
				if(typeof initialVal != "undefined")
				{
					var selectedValText = initialVal.split("_");
					var selectedVal = selectedValText[0] + "_" + selectedValText[1].replace(/\ /g, '_');
					var selectedValToDisplay = selectedValText[1];
					var selectedLimit = selectedValText[2];
				}
				
				if(typeof initialDeVal != "undefined")
				{
					var deselectedValText = initialDeVal.split("_");
					var deSelectedVal = deselectedValText[0] + "_" + deselectedValText[1].replace(/\ /g, '_');
				}

				if(typeof selectedVal != "undefined"){
					var label = $("#cvmSetting"+lotNumber[1]).clone();
					label.attr("id","cvmSetting" + lotNumber[1] + "_" + selectedVal);
					var cvmLabel = label.find("#cvmCardLabel");
					cvmLabel.attr("id","cvmCardLabel_"+selectedVal);
					var cvm = label.find("#cvmLimit"+ lotNumber[1]);
					cvm.attr("id","cvmLimit"+ lotNumber[1] +"_"+selectedVal);
					cvm.attr("name","cvmLimit"+ lotNumber[1] +"_"+selectedVal);
					
					cvm.on('change',function(e) {	
						var id = this.id;
						var beforeLotNumber = id.split("cvmLimit");
						var afterLotNumber = beforeLotNumber[1].split("_");
						
						cardScheme = $('#cardScheme'+afterLotNumber);	
						
						var cvmError = false;
						for(var t = 0 ; t < cardScheme.val().length ; t++){		
							
							var selValText = cardScheme.val()[t].split("_");
							var selectedValText = selValText[0] + "_" + selValText[1].replace(/\ /g, '_');				
							if(!successValidateField($("#cvmLimit"+ lotNumber[1] +"_"+selectedValText).val(), regex_cvmLimit, "#cvmLimitError"+lotNumber[1], error_cvmLimit)){
								cvmError = true;
							}		
						}
						
						if(cvmError){
							thisShowError("#cvmLimitError"+lotNumber[1], error_cvmLimit);
						}else{						
							thisHideError("#cvmLimitError"+lotNumber[1]);
						}		
						$('#scrollBox').css('height', $('#step1').height());					
					});
					
					cvmLabel.html(selectedValToDisplay);
					cvm.onChange
					label.show();
					$("#cvmMarker"+lotNumber[1]).before(label);
				}
			
				if(typeof deSelectedVal != "undefined"){
					$("#cvmSetting" + lotNumber[1] + "_" +deSelectedVal).remove();				
						var id = this.id;
						var beforeLotNumber = id.split("cardScheme");
						var afterLotNumber = beforeLotNumber[1].split("_");
						
						cardScheme = $('#cardScheme'+afterLotNumber);	
					var cvmError = false;
					
					if(cardScheme.val() != null){
						for(var t = 0 ; t < cardScheme.val().length ; t++){				
							var deselectValText = cardScheme.val()[t].split("_");
							var deSelectedValText = deselectValText[0] + "_" + deselectValText[1].replace(/\ /g, '_');	
								
							if(!successValidateField($("#cvmLimit"+ lotNumber[1] +"_"+deSelectedValText).val(), regex_cvmLimit, "#cvmLimitError"+lotNumber[1], error_cvmLimit)){
								cvmError = true;
								break;
							}		
						}
					}
						
					if(cvmError)
						thisShowError("#cvmLimitError"+lotNumber[1], error_cvmLimit);
					else						
						thisHideError("#cvmLimitError"+lotNumber[1]);			
				}
				$('#scrollBox').css('height', $('#step1').height());
				});	
			}
		}		
		$('#scrollBox').css('height', $('#step1').height());
}

function cardSchemeSelection(cardScheme,isIPP, serviceProvider){
	cardScheme.empty();
	var lotNumber = cardScheme.attr('name').split("cardScheme");
	$.ajax({  
	  	type: "GET",
	    url: "getCardSchemeSelection?isIPP="+isIPP+"&serviceProvider="+serviceProvider,
	    //data: "id=" + id + "&action="+action,
	    success: function(response){
	    	//console.log(response);
	    	cardScheme.append(response);
	    	cardScheme.trigger("chosen:updated");
	    	
	    	//Remove All selected card scheme
	    	let selectedCardList = $("#step1").find("[id^=cvmSetting" + lotNumber[1] + "_]");
			for (let c = 0; c < selectedCardList.length; c++) {
				selectedCardList.remove();
			}
	    },
	    error: function(e){
	    	//console.log(response);
	    }
	  });	
}	

function cardSchemeSelectionEdit(cardScheme,isIPP, serviceProvider){
	cardScheme.empty();
	var lotNumber = cardScheme.attr('name').split("cardScheme");
	$.ajax({  
	  	type: "GET",
	    url: "getCardSchemeSelection?isIPP="+isIPP+"&serviceProvider="+serviceProvider,
	    //data: "id=" + id + "&action="+action,
	    success: function(response){
	    	//console.log(response);
	    	cardScheme.append(response);
	    	cardScheme.trigger("chosen:updated");
	    	
	    	//Remove All selected card scheme
	    	let selectedCardList = $("#paymentOption"+ lotNumber[1]).find("[id^=cvmSetting_]");
			for (let c = 0; c < selectedCardList.length; c++) {
				selectedCardList.remove();
			}
	    },
	    error: function(e){
	    	//console.log(response);
	    }
	  });	
}	

function isMbbAmexCardScheme(cardScheme, serviceProvider){
	
	var isMbbAmex = false;
	
	if (serviceProvider === "MBB" && cardScheme.val() != null) {
		for(var t = 0 ; t < cardScheme.val().length ; t++){
			var deselectValText = cardScheme.val()[t].split("_");

			if(deselectValText[0] === 'AMEX'){
				isMbbAmex = true;
				break;
			}		
		}
	}
	
	return isMbbAmex;
}
