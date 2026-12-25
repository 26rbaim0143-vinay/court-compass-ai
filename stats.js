/* OFFICIAL COURT STATISTICS. Source: NCRB "Crime in India", Volume III, Tables 18A.1, 18A.2, 18A.5.
   TO ADD A NEW YEAR: copy a year block, change the year, type in the new figures, save. The graphs update themselves.
   state rows: "Name|new cases sent to court|cases disposed by courts|pending at year end"
   offence rows: [sent, disposed, pending]  (null = not available) */
const STATS = {
 sources: {
  2022:"https://www.ncrb.mha.gov.in/uploads/nationalcrimerecordsbureau/custom/ciiyearwise2022/1701608543CrimeinIndia2022Book3.pdf",
  2024:"https://www.ncrb.mha.gov.in/uploads/files/3CrimeinIndia2024-VolumeIII1.pdf"
 },
 states: {
  2022: `Andhra Pradesh|157751|142003|225109
Arunachal Pradesh|1453|631|27178
Assam|42092|45812|321664
Bihar|177255|25641|1582705
Chhattisgarh|60723|46246|229787
Goa|2162|1663|15560
Gujarat|119746|177859|1374935
Haryana|51825|26398|258127
Himachal Pradesh|10405|6126|115213
Jharkhand|29655|18977|166651
Karnataka|94144|85461|455294
Kerala|229046|194412|738578
Madhya Pradesh|256632|189342|1109492
Maharashtra|274746|193763|2128298
Manipur|156|85|5594
Meghalaya|804|652|13968
Mizoram|1984|1584|3167
Nagaland|473|334|2381
Odisha|112370|28612|864711
Punjab|25415|19970|110259
Rajasthan|117388|90595|642104
Sikkim|287|377|741
Tamil Nadu|152357|184528|606729
Telangana|123360|88781|359129
Tripura|3206|2686|19691
Uttar Pradesh|297714|128631|1591109
Uttarakhand|11079|1891|64795
West Bengal|138749|29368|1693022
Andaman and Nicobar Islands|412|282|4894
Chandigarh|1584|1382|7147
Dadra and Nagar Haveli and Daman and Diu|536|905|1899
Delhi|88904|61124|375204
Jammu and Kashmir|22884|17418|106611
Ladakh|352|304|471
Lakshadweep|36|29|207
Puducherry|3841|804|15267`,
  2024: `Andhra Pradesh|88468|83405|240630
Arunachal Pradesh|1296|629|28387
Assam|30974|37597|241524
Bihar|162494|22984|1903357
Chhattisgarh|59694|45110|252180
Goa|1606|1344|15670
Gujarat|151631|174392|1261004
Haryana|50788|44963|285654
Himachal Pradesh|9458|8709|118969
Jharkhand|25819|28996|173900
Karnataka|107811|82851|485901
Kerala|167730|158058|772033
Madhya Pradesh|233892|232766|1131859
Maharashtra|291076|181501|2341915
Manipur|199|96|5873
Meghalaya|540|872|13433
Mizoram|1889|1698|3269
Nagaland|436|279|2838
Odisha|102417|56960|985218
Punjab|28458|19597|129403
Rajasthan|106392|71892|711297
Sikkim|418|226|849
Tamil Nadu|176074|139901|616597
Telangana|135580|103568|397588
Tripura|2214|2815|19868
Uttar Pradesh|339659|161025|1964501
Uttarakhand|13081|5614|77861
West Bengal|139603|39561|1880819
Andaman and Nicobar Islands|347|313|5106
Chandigarh|1087|1101|7145
Dadra and Nagar Haveli and Daman and Diu|496|222|2305
Delhi|88063|57655|434981
Jammu and Kashmir|18099|15745|113598
Ladakh|396|316|591
Lakshadweep|34|6|217
Puducherry|2449|371|18282`
 },
 offences: {
  murder:    {label:"Murder",                    2022:[25658,16337,247623],   2024:[22963,20082,254732]},
  negligence:{label:"Death by negligence (incl. road accidents)", 2022:[118663,61782,781288], 2024:[126737,79916,866125]},
  rape:      {label:"Rape",                      2022:[26508,19800,178485],   2024:[24614,20992,185785]},
  hurt:      {label:"Hurt / assault",            2022:[570027,294275,3357716],2024:[373041,183771,2220189]},
  theft:     {label:"Theft",                     2022:[191540,99177,1198554], 2024:[191822,116052,1362554]},
  robbery:   {label:"Robbery",                   2022:[21107,9881,204238],    2024:[17818,12590,217130]},
  cheating:  {label:"Cheating / fraud",          2022:[null,25279,454801],    2024:[64024,30462,518349]},
  breach:    {label:"Criminal breach of trust",    2022:[15158,6128,144971],    2024:[16204,7690,162717]},
  cruelty:   {label:"Cruelty by husband / relatives", 2022:[123297,null,null],  2024:[108574,72401,854798]},
  kidnap:    {label:"Kidnapping and abduction",    2022:[41656,16024,308456],   2024:[28889,11825,205885]},
  trespass:  {label:"Criminal trespass",           2022:[37833,null,null],      2024:[31957,18862,205215]},
  burglary:  {label:"Burglary / house-breaking",   2022:[45596,23077,368929],   2024:[45304,30722,399603]},
  extortion: {label:"Extortion",                   2022:[8345,3463,47725],      2024:[8622,4338,56274]}
 },
 /* 2024, all India, completed trials: [under 1 yr, 1-3, 3-5, 5-10, over 10] */
 duration: {
  magistrate:[874318,498085,229979,97078,22889],
  sessions:[81906,86839,55242,24434,6276],
  pocso:[12731,15938,8113,4581,705],
  all:[1570912,1032684,525274,224736,56705]
 }
};
