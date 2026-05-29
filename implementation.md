https://gujrera.gujarat.gov.in/project_reg/public/global-search
ye post api call kro or ye bhejo

{"query":"The gold by samor","startWith":0,"dataSize":25}

search api ess type se kam kregi
abhi jo api call ki hai uske response me data me entityId aayi hai ab usko leke ye api call kro

https://gujrera.gujarat.gov.in/quarter/public/get-qtr-form-details/{entityId}

or response aaye vo btana

https://gujrera.gujarat.gov.in/dashboard/get-all-block-chart-details-by-id/{entityId}

yani apne project me aesa implement kro ki apn search kre tab 1 st wali api call ho or ye abhi jo api di hai ye bhi uske response aane ke bad call ho jaye or dikhaye dashboard pr yani uper global search hoga or jab ham view krenge project ko toh uper dashboard or second wali jo api call ki hai usme jo response me formThreeId aayi hai usko leke

abhi jo mene just ye uper api di hai eske response me milega bname yani block name ok

toh ye chije mil gyi tumko

{"blockName":"BLOCK-A+B","formThreeId":430119}

toh ye chije leke tumko jab ham search kre uske bad niche project aajaye response me uss pr view pr click kre toh ye post api ess ke sath me call krna

https://gujrera.gujarat.gov.in/formthree/public/get-inv-details-for-view
{"blockName":"BLOCK-A+B","formThreeId":430119}

esse fir aesa data aayega

{
"status": "200",
"masssge": "Success",
"errKey": null,
"code": null,
"data": [
{
"id": 47848566,
"formThreePk": 430119,
"blockId": null,
"blockName": "BLOCK-A+B",
"usage": "Residential",
"flatNo": "A-101",
"carpetArea": 208.78,
"areaofExBalcony": 23.19,
"status": "UNBOOKED",
"unitConsideration": "12526800",
"receivedAmount": "0",
"balanceAmount": "12526800",
"encumbranceStatus": "No Encumbrance",
"dateOfAgrrement": null,
"alloteeName": "",
"typeofKYC": null,
"kycId": null,
"redeveloped": "NO",
"mobileNumber": null,
"createdOn": "2026-01-07T10:53:48.493+0530",
"kycid": null
},
{
"id": 47848567,
"formThreePk": 430119,
"blockId": null,
"blockName": "BLOCK-A+B",
"usage": "Residential",
"flatNo": "A-102",
"carpetArea": 208.78,
"areaofExBalcony": 23.19,
"status": "UNBOOKED",
"unitConsideration": "12526800",
"receivedAmount": "0",
"balanceAmount": "12526800",
"encumbranceStatus": "No Encumbrance",
"dateOfAgrrement": null,
"alloteeName": "",
"typeofKYC": null,
"kycId": null,
"redeveloped": "NO",
"mobileNumber": null,
"createdOn": "2026-01-07T10:53:48.496+0530",
"kycid": null
}
]
}

toh ye hi data toh ham json me aapko dete hai sabse simple aesa kro jese hi ham view kre toh ye json ka preview pura + excel export ka button only limited chije export ho like name , block number , status , flatno , number bas ye sari apis ke sath me ess project me best do apna or single color UI or responsive or no animation no rounded fully single color with and black UI btton high blue

give me this fully project ready according my reqirement

or jab multiple block name honge tab sabki api alg alg blockname se call hogi like ye data dekho

{
"status": "200",
"message": "data fetch successfully",
"data": [
{
"bname": "A",
"booked": "65",
"unbooked": "51",
"perc": "56.0345"
},
{
"bname": "B",
"booked": "77",
"unbooked": "39",
"perc": "66.3793"
},
{
"bname": "C",
"booked": "36",
"unbooked": "80",
"perc": "31.0345"
}
]
}

to eski api calls aese honge

https://gujrera.gujarat.gov.in/formthree/public/get-inv-details-for-view
post me -> {"blockName":"A","formThreeId":438816}

https://gujrera.gujarat.gov.in/formthree/public/get-inv-details-for-view
post me -> {"blockName":"B","formThreeId":438816}

https://gujrera.gujarat.gov.in/formthree/public/get-inv-details-for-view
post me -> {"blockName":"C","formThreeId":438816}

ohk ye apne according adjustment kro or excel export kre toh 3 excel export honi chayiye

{projectName} + Block A
{projectName} + Block B
{projectName} + Block C

or previw me bhi proper block wise dikhni chayiye ohk implement this
