 
$(document).ready(function() {
	// hint text
		var hint_contact_prefix = "0X";
		var hint_contact_prefix_mobile = "01X";
		var hint_contact_body = "1234567";
		var hint_email = "john.doe@gmail.com";
	// advanced phone(landline & mobile) checking (prefix)
		function addContactPrefixCheck(id,errorDiv,errorMsg) {
			$(id).on('change',function() {
				// remove leading and trailing spaces
				$(this).val($.trim($(this).val()));
				// get text
				var text = $(this).val();
				// get length
				var length = $(this).val().length;
				// lets begin
				var invalid = false;
				// just do it (nike)
				if(invalidFormat(text, regex_contact_prefix)) {
					invalid = true;
				} else {
					invalid = contactPrefixAdditionalCheck(length, text);
				}
				// validate
				if(invalid == true) {
					thisShowError(errorDiv, errorMsg);
				} else {
					thisHideError(errorDiv);
				}
				// propagate change
				if($("#businessContact_body").val() != hint_contact_body) {
					$("#businessContact_body").trigger('change');
				}
			});
		};
		
		function contactPrefixAdditionalCheck(length, text){
			var invalid = false;
			if(length == 2) {
				// case of 1X (mobile)
				var firstChar = text.charAt(0);
				if(firstChar == "1") {
					// add 0 in front
					$(this).val("0" + text);
				}
				//have to be 08X, not just 08
				if(text.indexOf("08") == 0){
					invalid = true;
				}
			} else if(length == 3) {
				// case of 00X (landline)
				var secondChar = text.charAt(1);
				if(secondChar == "0") {
					// remove firstChar
					$(this).val(text.substring(1,3));
				}
			} else {
				invalid = true;
			}
			
			return invalid;
		}
		// advanced phone(landline & mobile) checking (body)
		function addContactBodyCheck(id,errorDiv,errorMsg) {
			$(id).on('change',function() {
				// remove leading and trailing spaces
				$(this).val($.trim($(this).val()));
				// get text
				var text = $(this).val();
				// get length
				var length = $(this).val().length;
				// lets begin
				var invalid = false
				var prefix = $("#businessContact_prefix").val();
				// just do it (nike)
				if(invalidFormat(text, regex_contact_body)) {
					invalid = true;
				} else {
					if(prefix.length == 2 && prefix.indexOf("08") == 0){
						invalid = true;
					}else{
						invalid = contactBodyAdditionalCheck(length, prefix);
					}
				}
				// validate
				if(invalid == true) {
					thisShowError(errorDiv, errorMsg);
				} else {
					thisHideError(errorDiv);
				}
			});
		};
		
		function contactBodyAdditionalCheck(length, prefix){
			var invalid = false;
			var prefixWith8Body = [ "03", "011","015" ];
			var has8Body = ($.inArray(prefix, prefixWith8Body) != -1);
			
			if(length == 7) {
				// case of 03 or 011 prefix
				if(has8Body) {
					invalid = true;
				}
			} else if(length == 8) {
				// case of 03 or 011 prefix
				if(has8Body) {
					invalid = false;
				} else {
					invalid = true;
				}
			} else if(length == 6){
				if(prefix.length == 3 && prefix.indexOf("08") == 0){
					invalid = false;
				}else{
					invalid = true;
				}
			} else {
				invalid = true;
			}
			
			return invalid;
		}
	// enforce input checkings
	//addInputCheck('#mid',regex_mid,error_mid);
	addInputCheck('#businessName',regex_businessName,error_businessName);
	addInputCheck('#businessShortName',regex_businessShortName,error_businessShortName);
	addInputCheck('#businessRegistrationNo',regex_businessRegistrationNumber,error_businessRegistrationNumber);
	addInputCheck_3('#address1','#address2',regex_address,'#addressError',error_address);
	addInputCheck_3('#address2','#address1',regex_address,'#addressError',error_address);
	addInputCheck('#postcode',regex_postcode,error_postcode);

	addInputCheck('#city',regex_city,error_city);
	//addContactPrefixCheck('#businessContact_prefix','#businessContactError',error_businessContact);
	//addContactBodyCheck('#businessContact_body','#businessContactError',error_businessContact);
	addInputCheck('#fullName',regex_name,error_name);
	addInputCheck_2('#contact_prefix',regex_contact_prefix_mobile,"#contactError",error_contact);
	addInputCheck_2('#contact_body',regex_contact_body,"#contactError",error_contact);
	addInputCheck('#email',regex_email,error_email);
	addInputCheck('#maxAmountPerTransac',regex_amount,error_amount);
	addInputCheck('#maxAmountPerMonth',regex_amount,error_amount);
	addInputCheck('#maxAmountPerDay',regex_amount,error_amount);
	
	var dupItemArr;
		 function validateInput1(){
			  //return successValidateField($("#mid").val(),regex_mid,"#midError",error_mid);
			  return true;
		 }
		 function validateInput2(){			  
			  return successValidateField($("#businessName").val(),regex_businessName,"#businessNameError",error_businessName);
		 }
		 function validateInput3(){			  
			  return successValidateField($("#businessShortName").val(),regex_businessShortName,"#businessShortNameError",error_businessShortName);
		 }
		 function validateInput4(){			  
			  return successValidateField($("#businessRegistrationNo").val(),regex_businessRegistrationNumber,"#businessRegistrationNoError",error_businessRegistrationNumber);
		 }
		 function validateInput5_1(){			  
			  return successValidateField($("#address1").val(),regex_address,"#addressError",error_address);
		 }
		 function validateInput5_2(){			  
			 // return successValidateField($("#address2").val(),regex_address,"#addressError",error_address);
			  return true;
		 }
		 function validateInput6(){			  
			  return successValidateField($("#postcode").val(),regex_postcode,"#postcodeError",error_postcode);
		 }
		 function validateInput7(){			  
			  return successValidateField($("#city").val(),regex_city,"#cityError",error_city);
		 }	
		 /* function validateInput8_1(){	
			 return successValidateField($("#businessContact_prefix").val(),regex_contact_prefix,"#businessContactError",error_businessContact) && notEqualsToEg($("#businessContact_prefix").val(),hint_contact_prefix,"#businessContactError",error_businessContact);
			 var firstLevel = successValidateField($("#businessContact_prefix").val(),regex_contact_prefix,"#businessContactError",error_businessContact) && notEqualsToEg($("#businessContact_prefix").val(),hint_contact_prefix,"#businessContactError",error_businessContact);
			 var secondLevel = contactPrefixAdditionalCheck($("#businessContact_prefix").val().length, $("#businessContact_prefix").val());
			 var finalResult = false;
			 
			 if(firstLevel && !secondLevel){
				 finalResult = true;
			 }else{
				 thisShowError("#businessContactError",error_businessContact);
			 }
			 
			 return finalResult;
		 }	
		 function validateInput8_2(){	
			  return successValidateField($("#businessContact_body").val(),regex_contact_body,"#businessContactError",error_businessContact) && notEqualsToEg($("#businessContact_body").val(),hint_contact_body,"#businessContactError",error_businessContact);
			  var firstLevel = successValidateField($("#businessContact_body").val(),regex_contact_body,"#businessContactError",error_businessContact) && notEqualsToEg($("#businessContact_body").val(),hint_contact_body,"#businessContactError",error_businessContact);
			  var secondLevel = contactBodyAdditionalCheck($("#businessContact_body").val().length, $("#businessContact_prefix").val());
			  var finalResult = false;
			  
			  if(firstLevel && !secondLevel){
				  finalResult = true;
			  }else{
				  thisShowError("#businessContactError",error_businessContact);
			  }
			  
			  return finalResult;
		 } */
		 function validateInput9(){			  
			  return successValidateField($("#fullName").val(),regex_name,"#fullNameError",error_name);
		 }
		 function validateInput10_1(){			 	
			  return successValidateField($("#contact_prefix").val(),regex_contact_prefix_mobile,"#contactError",error_contact) && notEqualsToEg($("#contact_prefix").val(),hint_contact_prefix,"#contactError",error_contact);
		 }
		 function validateInput10_2(){			 	
			  return successValidateField($("#contact_body").val(),regex_contact_body,"#contactError",error_contact) && notEqualsToEg($("#contact_body").val(),hint_contact_body,"#contactError",error_contact);
		 }
			 
		 function validateInput11(){			  
			 return successValidateField($("#email").val(),regex_email,"#emailError",error_email) && notEqualsToEg($("#email").val(),hint_email,"#emailError",error_email);			  		
		 }
		 function validateInput12(){			  
			  return (successValidateField($("#maxAmountPerTransac").val(),regex_amount,"#maxAmountPerTransacError",error_amount)  && correctAmountEntered($("#maxAmountPerTransac").val(),10,"#maxAmountPerTransacError",error_amount));
		 }
		 function validateInput13(){			  
			  return successValidateField($("#maxAmountPerMonth").val(),regex_amount,"#maxAmountPerMonthError",error_amount) && correctAmountEntered($("#maxAmountPerMonth").val(),10,"#maxAmountPerMonthError",error_amount);
		 }
		 function validateInput14(){			  
			  return successValidateField($("#maxAmountPerDay").val(),regex_amount,"#maxAmountPerDayError",error_amount) && correctAmountEntered($("#maxAmountPerDay").val(),10,"#maxAmountPerDayError",error_amount);
		 }
		 
		 function validateInput17(){
			 var currentMidListSize = $('#existingMidList').val();
			 var validate = true;
			 
			 for(var count = 0; count < currentMidListSize; count++){
				var paymentType = $('#paymentType'+count).val();
			 }
			 
			 return validate;
		 }
		 
		 function validateInput18(){
			 
			 var validate = true;
			 var currentMidListSize = $('#existingMidList').val();
			 for(var count = 0; count < currentMidListSize; count++){
				 if($('#isRetailEnabled'+count).val() == 'true'){
					 var cardScheme =  $("[id^=cardScheme"+count+"]").not("#cardSchemeSetting").not("#cardScheme_chosen");
					 if(cardScheme[0].selectedOptions.length == 0){
							thisShowError("#midCardSchemeError", "Please choose one card scheme");
							validate = false;
						}else{
							thisHideError("#midCardSchemeError");
							cvmError = false;
							/* for(var t = 0 ; t < cardScheme.val().length ; t++){
								var selValText = cardScheme.val()[t].split("_");
								var selectedValText = selValText[0] + "_" + selValText[1].replace(/\ /g, '_');	
								if(!successValidateField($("#cvmLimit"+count+"_"+selectedValText).val(), regex_cvmLimit, "#cvmLimitError", error_cvmLimit)){
									validate = false;
									cvmError = true;
								}		
							}
							if(cvmError){
								thisShowError("#cvmLimitError"+count, error_cvmLimit);
							}else{						
								thisHideError("#cvmLimitError"+count);
							}	 */	
					 }
				 }
			 }
			 
			 return validate;
		 }
		 
    function showResponse(responseText, statusText, xhr, $form)  {
    	// bind back the click event
    	$('.next').on('click',function(){
    		goNext($(this));
    	});
     	if(xhr.responseText=="success"){     		
     		nextPage(1);
     		$('#customForm').off('submit');
     	}else if(xhr.responseText!="success"){     		
     		$('#customForm').off('submit');     		
     		dupItemArr=[];
     		dupItemArr=xhr.responseText.split(',');
     		showDuplicateError();
        	$(".next").attr("disabled", false);
     	}
    } 
    
    var options = { 
        success:       showResponse,
        url:       'checkItemsAvailabilityEdit'
    }; 
    
    function toSubmit(opt){    	
    	$(".next").attr("disabled", false);
        $('#customForm').on('submit',function() {
        	
           $(this).ajaxSubmit(opt);     
            return false; 
        });
        $('#customForm').trigger('submit') ;  
        
    }   

	function showDuplicateError(){
		hideAllDuplicateErrors();
		for(var i=0;i< dupItemArr.length;i++){			
			thisShowError("#"+dupItemArr[i]+"Error", "Duplicated. Not Available");
		}
		$('#scrollBox').css('height', $('#step1').height());
	}	
	
	function hideAllDuplicateErrors(){			
		thisHideError("#businessNameError");
		thisHideError("#midError");
		thisHideError("#contactError");
		thisHideError("#emailError");
	}
	
	$('.next').on('click',function(){
		goNext($(this));
	});
	
	$('.prev').on('click',function(){
		$(".generatedPlanCodeTemplate").remove();
		prevPage($(this).attr('id'));		
	});
	
	$("#submitThis").on('click',function() {
		$('#customForm').attr('action','doUpdateCompany');
		$('#customForm').trigger('submit') ; 
	});
	
	function goNext(thisClick){ 
		//alert($(dummy).attr('id'));
		if($(thisClick).attr('id')==1){
			var error = false;
			if(validateInput1() == false) {
				error = true;
			}
			if(validateInput2() == false) {
				error = true;
			}
			if(validateInput3() == false) {
				error = true;
			}
			if(validateInput4() == false) {
				error = true;
			}
			if(validateInput5_1() == false && validateInput5_2 == false) {
				error = true;
			}
			if(validateInput6() == false) {
				error = true;
			}
			if(validateInput7() == false) {
				error = true;
			}
			if(validateInput9() == false) {
				error = true;
			}
			if(validateInput10_1() == false) {
				error = true;
			}
			if(validateInput10_2() == false) {
				error = true;
			}
			if(validateInput11() == false) {
				error = true;
			}
			if(validateInput12() == false) {
				error = true;
			}
			if(validateInput13() == false) {
				error = true;
			}
			if(validateInput14() == false) {
				error = true;
			}
			if(validateInput17() == false) {
				error = true;
			}
			
			if(validateInput18() == false) {
				error = true;
			}

			var errorPaymentOption = validatePaymentOptionForEditCompany();
			console.log(errorPaymentOption);
			if(error == false && errorPaymentOption == false) {
		 		
		 		$("#businessNamePass").html($("#businessName").val());
		 		$("#businessShortNamePass").html($("#businessShortName").val());
		 		$("#businessRegistrationNoPass").html($("#businessRegistrationNo").val());
		 		$("#address1Pass").text($("#address1").val()).html();
		 		$("#address2Pass").text($("#address2").val()).html();
		 		$("#postcodePass").html($("#postcode").val());
		 		$("#cityPass").html($("#city").val());
		 		$("#statePass").html($("#state").val());
		 		$("#businessContactPass").html($("#businessContact").val());
		 		$("#salutationPass").html($("#salutation").val());
		 		$("#fullNamePass").html($("#fullName").val());
		 		$("#contactPass").html("+6 " + $("#contact_prefix").val() + " - " + $("#contact_body").val());
			 	$("#emailPass").html($("#email").val());
		 		$("#maxAmountPerTransacPass").html($("#maxAmountPerTransac").val());
		 		$("#maxAmountPerMonthPass").html($("#maxAmountPerMonth").val());
		 		$("#maxAmountPerDayPass").html($("#maxAmountPerDay").val());
		 		
		 		if ($("#referralCheckbox").is(':checked')) {
		 			$("#merchantTypePass").html($("#referralCheckbox").val());
		 		} else if ($("#pfgpCheckbox").is(':checked')) {
		 			$("#merchantTypePass").html($("#pfgpCheckbox").val());
		 		}
		 	}else{ 
		 		$('#scrollBox').css('height', $('#step1').height());	
		 		$(".next").attr("disabled", false);					 		
		 		return false;
		 		
		 	}			
			toSubmit(options);
			renderExistingMIDValues();
			renderAdditionalPlanCodesPerMid();
			renderPaymentOptionEditCompany();
			$(thisClick).off('click');
		}
	}
	
	
		 
	/* Quick Fix */
	$("input").on('focus',function(){
		$('#step2').css('display', 'none');
		$('#scroll').css('width', 736);
	});			
	$("input").on('blur',function(){
		$('#scroll').removeAttr("style");
		$('#step2').removeAttr("style");
	});
	
	renderExistingCardSchemeForEdit();
	
}); 

function createNewIppPlanForEditCompany(counter){
	var currentCounter = $('#planCodeMapCount'+counter).val();
	createNewIppPlanOptionForEditCompany(counter, currentCounter);
	var incrementedCounter = parseInt(currentCounter)+1;
	$('#planCodeMapCount'+counter).val(incrementedCounter);
	$('#scrollBox').css('height', $('#step1').height());
}

function renderExistingMIDValues(){
	var currentMidListSize = $('#existingMidList').val();

	for(var count = 0; count < currentMidListSize; count++){
				
		if($("#midStatusEnable" + count).is(":checked")){
			$("#midStatus" + count).html("<span style='color:green;'>Enabled</span>");
		}else if($("#midStatusDisable" + count).is(":checked")){
			$("#midStatus" + count).html("<span style='color:red;'>Disabled</span>");
		}
		
		if($("#preAuthTypeEnable" + count).is(":checked")){
			$("#preAuthTypePass" + count).html("<span>Card Present Completion</span>");
		}else if($("#preAuthTypeDisable" + count).is(":checked")){
			$("#preAuthTypePass" + count).html("<span>Card Not Present Completion</span>");
		}
				
		var paymentType = $('#paymentType' + count).val();
		var cardScheme =  $("#step1").find("[id^=cardScheme"+count+"]").not("#cardSchemeSetting").not("#cardScheme_chosen");
		var serviceProvider = $('#serviceProviderEC' + count).val();
		var hostSwingPriority = $('.hostSwingPriority' + count).val();
		$("#hostSwingPriorityPass" + count).html("<span>"+ hostSwingPriority +"</span>");
		
		if(paymentType == "Retail" || paymentType == "IPP" || paymentType == "MyDebit" || paymentType == "Retail & QR" || paymentType == "Retail & MyDebit"
			|| paymentType == "PreAuth"){		
			console.log(paymentType);
			console.log(cardScheme.val());
			$("#cardSchemeString"+count).val(cardScheme.val());
			var cvm = "";
			var cardTypeString = "";

			for(var i = 0 ; i < cardScheme.val().length ; i ++){
				var selValText = cardScheme.val()[i].split("_");
				var cardType = "";
				
				
				cardType = selValText[1];
				
				cardTypeString += cardType + ", ";
				
				if(i == 0)
					cvm = cardType + " = " + $('#cvmLimit'+count+"_"+cardScheme.val()[i].replace(/\ /g, '_')).val();
				else
					cvm = cvm + "<br>" + cardType + " = " + $('#cvmLimit'+count+"_"+cardScheme.val()[i].replace(/\ /g, '_')).val();
			}
			
			cardTypeString = cardTypeString.substring(0, cardTypeString.length - 2);
			
			$("#cardSchemePass" + count).html("<span>"+ cardTypeString +"</span>");
			$("#cvmLimitPass" + count).html("<span>"+ cvm +"</span>");
			
			if($("#ippCheckbox"+count).attr("checked")){
				$("#paymentType"+count+"Pass").html("Retail & IPP");
			}else{
				$("#paymentType"+count+"Pass").html("Retail");
			}
		} else if (paymentType == "Fasspay Wallet"){
	 		if($("#fasspayQRCheckbox" + count).is(":checked")) {
	    		$("#fasspayQRSelection" + count).html("<p><img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>Fasspay QR</p>");
	    	} else {
	    		$("#fasspayQRSelection" + count).html("<p><img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>Fasspay QR</p>");
   			}
	 		
	 		if($("#alipayQRCheckbox" + count).is(":checked")) {
	    		$("#alipayQRSelection" + count).html("<p><img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>Alipay QR</p>");
	    	} else {
	    		$("#alipayQRSelection" + count).html("<p><img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>Alipay QR</p>");
   			}
	 		
	 		if($("#boostQRCheckbox" + count).is(":checked")) {
	    		$("#boostQRSelection" + count).html("<p><img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>Boost QR</p>");
	    	} else {
	    		$("#boostQRSelection" + count).html("<p><img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>Boost QR</p>");
   			}
	 		
	 		if($("#grabpayQRCheckbox" + count).is(":checked")) {
	    		$("#grabpayQRSelection" + count).html("<p><img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>GrabPay QR</p>");
	    	} else {
	    		$("#grabpayQRSelection" + count).html("<p><img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>GrabPay QR</p>");
   			}
	 		
	 		if($("#maybankQRCheckbox" + count).is(":checked")) {
	    		$("#maybankQRSelection" + count).html("<p><img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>Maybank QR</p>");
	    	} else {
	    		$("#maybankQRSelection" + count).html("<p><img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>Maybank QR</p>");
   			}
	 		
	 		if($("#mcashQRCheckbox" + count).is(":checked")) {
	    		$("#mcashQRSelection" + count).html("<p><img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>MCash QR</p>");
	    	} else {
	    		$("#mcashQRSelection" + count).html("<p><img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>MCash QR</p>");
   			}
	 		
	 		if($("#netspayQRCheckbox" + count).is(":checked")) {
	    		$("#netspayQRSelection" + count).html("<p><img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>NETSPay QR</p>");
	    	} else {
	    		$("#netspayQRSelection" + count).html("<p><img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>NETSPay QR</p>");
   			}

	 		if($("#tngQRCheckbox" + count).is(":checked")) {
	    		$("#tngQRSelection" + count).html("<p><img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>TnG QR</p>");
	    	} else {
	    		$("#tngQRSelection" + count).html("<p><img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>TnG QR</p>");
   			}
	 		
	 		if($("#unionpayQRCheckbox" + count).is(":checked")) {
	    		$("#unionpayQRSelection" + count).html("<p><img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>UnionPay QR</p>");
	    	} else {
	    		$("#unionpayQRSelection" + count).html("<p><img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>UnionPay QR</p>");
   			}
	 		
	 		if($("#shopeepayQRCheckbox" + count).is(":checked")) {
	    		$("#shopeepayQRSelection" + count).html("<p><img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>ShopeePay QR</p>");
	    	} else {
	    		$("#shopeepayQRSelection" + count).html("<p><img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>ShopeePay QR</p>");
   			}
	 		
	 		if($("#wechatpaymyQRCheckbox" + count).is(":checked")) {
	    		$("#wechatpayMYQRSelection" + count).html("<p><img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>WeChat Pay MY</p>");
	    	} else {
	    		$("#wechatpayMYQRSelection" + count).html("<p><img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>WeChat Pay MY</p>");
   			}
	 		
	 		if($("#wechatpaycnQRCheckbox" + count).is(":checked")) {
	    		$("#wechatpayCNQRSelection" + count).html("<p><img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>WeChat Pay CN</p>");
	    	} else {
	    		$("#wechatpayCNQRSelection" + count).html("<p><img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>WeChat Pay CN</p>");
   			}

			if ($("#duitNowQRCheckbox" + count).is(":checked")) {
				$("#duitNowQRSelection" + count).html("<p><img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>DuitNow QR</p>");
			} else {
				$("#duitNowQRSelection" + count).html("<p><img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>DuitNow QR</p>");
			}
	 		/*if($("#joyWalletQRCheckbox" + count).is(":checked")) {
	    		$("#joyWalletQRSelection" + count).html("<p><img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>_JoyWallet QR</p>");
	    	} else {
	    		$("#joyWalletQRSelection" + count).html("<p><img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>_JoyWallet QR</p>");
   			}*/
		} else if(serviceProvider === "TPA"){
			$("#cardSchemeString"+count).val(cardScheme.val());
			var cardTypeString = "";

			for(var i = 0 ; i < cardScheme.val().length ; i ++){
				var selValText = cardScheme.val()[i].split("_");
				var cardType = "";
				cardType = selValText[1];
				cardTypeString += cardType + ", ";
			}
			cardTypeString = cardTypeString.substring(0, cardTypeString.length - 2);

			$("#cardSchemePass" + count).html("<span>"+ cardTypeString +"</span>");

			if($("#tpaCheckbox" + count).is(":checked")) {
				$("#tpaSelection" + count).html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>TPA");
			} else {
				$("#tpaSelection" + count).html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>TPA");
			}

			if($("#cashOutCheckbox" + count).is(":checked")) {
				$("#cashOutSelection" + count).html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>CashOut");
			} else {
				$("#cashOutSelection" + count).html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>CashOut");
			}

			if($("#preAuthCheckbox" + count).is(":checked")) {
				$("#preAuthSelection" + count).html("<img src='../../resources/images/icon/imgTickS.png' height='15' width='18' style='margin-right:5px;'/>Pre Auth");
			} else {
				$("#preAuthSelection" + count).html("<img src='../../resources/images/icon/imgCrossS.png' height='15' width='15' style='margin-right:8px;'/>Pre Auth");
			}
		}else if(serviceProvider === "Maybank"){
			$("#cardSchemeString"+count).val(cardScheme.val());
			var cardTypeString = "";

			for(var i = 0 ; i < cardScheme.val().length ; i ++){
				var selValText = cardScheme.val()[i].split("_");
				var cardType = "";
				cardType = selValText[1];
				cardTypeString += cardType + ", ";
			}
			cardTypeString = cardTypeString.substring(0, cardTypeString.length - 2);

			$("#cardSchemePass" + count).html("<span>"+ cardTypeString +"</span>");
		}
	}
}

function renderAdditionalPlanCodesPerMid(){
	var currentMidListSize = $('#existingMidList').val();
	for(var count = 0; count < currentMidListSize; count++){		
		var planCodeCount = $('#planCodeMapCount'+count).val();
		
		var opts = $("#step1").find(".ippPlanTemplate" + count);
		
		opts.each(function(index) {
			var newDiv = $('#planCodeEditCompanyTemplate').clone();	
			newDiv.attr('class','generatedPlanCodeTemplate');
			
			var innerCount = $(this).find("#planCodeMap" + count).val();
			
			var planCodeValue = $('#planCode'+count + '-' + innerCount).val();
			var planCodeStatus;
			var ippMdr;
			
			if($("#ippStatusEnable" + count + "-" + innerCount).is(":checked")){
				planCodeStatus = "<span style='color:green;padding-left:100px'>Enabled</span>";
				ippMdr = "<span style='padding-left:100px;'>" + $("#ippMdr"+count+'-'+innerCount).val() + "&nbsp%</span>";
			}else if($("#ippStatusDisable" + count + "-" + innerCount).is(":checked")){
				planCodeStatus = "<span style='color:red;padding-left:100px'>Disabled</span>";
				ippMdr = "<span style='padding-left:95px;'>" + $("#ippMdr"+count+'-'+innerCount).val() + "&nbsp%</span>";
			}
			
			newDiv.find("#newIppPlanPass").html(planCodeValue + planCodeStatus + ippMdr);
			/* newDiv.find("#planCodeValue").html(planCodeValue);
			newDiv.find("#planCodeStatus").html(planCodeStatus+ippMdr); */
			//console.log(newDiv);
			$("#planCodeMarker" + count).before(newDiv);
		});
	}
}

