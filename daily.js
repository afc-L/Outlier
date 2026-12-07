// Outlier daily prompts.
// A scheduled task appends one entry per day (newest at the bottom).
// Each category: ["Prompt", tier0 (most common, 10 pts), tier1, tier2, tier3, tier4, tier5 (rarest, 100 pts)]
// Items are comma-separated; aliases are separated with "|" (the first is shown to players).
var OUTLIER_DAILY = window.OUTLIER_DAILY || [];
window.OUTLIER_DAILY = OUTLIER_DAILY;

OUTLIER_DAILY.push({date: "2026-12-07", cats: [
["Name a citrus fruit",
"orange,lemon,lime,grapefruit",
"tangerine,clementine,mandarin,blood orange,key lime",
"kumquat,pomelo,yuzu,satsuma,meyer lemon,navel orange,tangelo",
"bergamot,citron,calamansi|calamondin,ugli fruit,finger lime,kaffir lime|makrut lime,sweetie|oroblanco,cara cara orange,minneola,valencia orange,seville orange|bitter orange",
"buddha's hand,sudachi,kabosu,dekopon|sumo citrus,limequat,rangpur,etrog,mexican lime,australian desert lime,chinotto,bergamot orange,jabara,hassaku,iyokan,kiyomi,natsumikan,amanatsu",
"citrus medica,ichang papeda,khasi papeda,mangshanyegan,shikuwasa,tachibana,hyuganatsu,kinokuni,yuko,kalpi,australian round lime,blood lime,sunquat,orangequat,citrangequat"],

["Name a chili pepper",
"jalapeno,habanero,cayenne,bell pepper,ghost pepper",
"serrano,chipotle,poblano,scotch bonnet,carolina reaper,thai chili|bird's eye chili,banana pepper,anaheim",
"pepperoncini,ancho,guajillo,pasilla,chile de arbol,tabasco,piri piri|peri peri,cherry pepper,shishito,padron,fresno,hatch chile,cubanelle",
"trinidad moruga scorpion,7 pot|seven pot,naga viper,bhut jolokia,infinity chili,dragon's breath,pepper x,aji amarillo,aji panca,rocoto,datil,mulato,cascabel,morita,costeno,chilhuacle,piquin,pequin,tepin|chiltepin,espelette,aleppo pepper,kashmiri chili,urfa biber,gochugaru,korean chili",
"aji charapita,aji limo,aji dulce,lemon drop,fatalii,madame jeanette,wiri wiri,bishop's crown,peppadew,friggitello,piment d'espelette,biquinho,malagueta,naga morich,dorset naga,kambuzi,goat pepper,bird pepper,facing heaven pepper,er jing tiao,huy fong,ring of fire,santa fe grande,hungarian wax",
"bolivian rainbow,fish pepper,chocolate habanero,rocotillo,aji cristal,purira,carolina cayenne,trinidad perfume,pimenta de neyde,sugar rush peach,7 pot douglah,brain strain,chocolate bhutlah,komodo dragon pepper"],

["Name a Winter Olympic event",
"ice hockey|hockey,figure skating,skiing,snowboarding,bobsled|bobsleigh",
"curling,speed skating,luge,ski jumping,downhill|downhill skiing,biathlon,cross-country skiing,slalom",
"skeleton,short track|short track speed skating,giant slalom,super-g|super g,halfpipe,moguls,aerials,slopestyle,big air,nordic combined,ice dancing,pairs skating,snowboard cross,ski cross",
"alpine combined,team event,parallel giant slalom,mass start,pursuit,sprint,relay,team pursuit,individual|biathlon individual,skiathlon,team sprint,large hill,normal hill,mixed doubles curling,two-man bobsleigh,four-man bobsleigh,monobob,doubles luge",
"military patrol,skijoring,ski ballet|acro skiing,speed skiing,bandy,dog sled racing|sled dog racing,ice stock sport,winter pentathlon,skeleton team,ski mountaineering",
"parallel slalom,alpine team event,mixed relay,single mixed relay,mixed team ski jumping,luge team relay,big air snowboard,freeski halfpipe"],

["Name a chess term",
"checkmate,check,king,queen,pawn,knight,rook,bishop",
"castling,stalemate,en passant,promotion,opening,endgame,gambit,fork,pin,grandmaster",
"skewer,discovered check,zugzwang,sacrifice,blunder,tempo,draw,resign,fianchetto,sicilian defense|sicilian,queen's gambit,ruy lopez,french defense,caro-kann,elo rating|elo,blitz,bullet",
"double check,smothered mate,back rank mate,scholar's mate,fool's mate,perpetual check,threefold repetition,fifty-move rule,zwischenzug,desperado,outpost,isolated pawn,passed pawn,doubled pawns,pawn storm,open file,battery,x-ray,windmill,decoy,deflection,overloading,interference,underpromotion,j'adoube,touch-move,time control,increment,simul|simultaneous exhibition",
"trebuchet,lucena position,philidor position,vancura position,opposition,triangulation,corresponding squares,fortress,bishop pair,minority attack,hedgehog,stonewall,maroczy bind,hanging pawns,isolani,luft,prophylaxis,swindle,patzer,kibitzer,fischer random|chess960,bughouse,blindfold chess,correspondence chess,anand's mate,anastasia's mate,arabian mate,boden's mate,epaulette mate,greco's mate,legal's mate,opera mate",
"novotny,grimshaw,plachutta,holzhausen,excelsior,albino,babson task,allumwandlung,healey,turton,loyd-turton,indian theme,bristol,dresden,roman theme,valladao task,switchback,echo,model mate"],

["Name a horse breed",
"arabian,thoroughbred,mustang,clydesdale,quarter horse,pony",
"appaloosa,paint|paint horse,shetland pony,palomino,friesian,percheron,morgan,draft horse,pinto",
"andalusian,lipizzaner|lipizzan,tennessee walking horse|tennessee walker,shire,belgian|belgian draft,hanoverian,welsh pony,icelandic horse|icelandic,standardbred,haflinger,mule,miniature horse,akhal-teke,lusitano,paso fino,warmblood,trakehner,connemara",
"suffolk punch,gypsy vanner|gypsy cob|vanner,fjord|norwegian fjord,holsteiner,oldenburg,dutch warmblood|kwpn,selle francais,irish draught,cleveland bay,exmoor pony,dartmoor pony,new forest pony,highland pony,fell pony,dales pony,peruvian paso,criollo,mangalarga marchador,marwari,kathiawari,barb,przewalski's horse|przewalski,brumby,camargue,falabella,american saddlebred,rocky mountain horse,missouri fox trotter,kiger mustang,chincoteague pony,banker horse,knabstrupper",
"karabakh,yakut horse,mongolian horse,kabardin,don horse,budyonny,orlov trotter,russian heavy draft,vladimir heavy draft,sorraia,garrano,pottok,merens,boulonnais,ardennes|ardennais,comtois,breton,noriker,schwarzwalder fuchs,murgese,maremmano,bardigiano,tersk,nokota,spanish mustang,florida cracker horse,marsh tacky,choctaw horse,newfoundland pony,sable island horse,canadian horse,caspian horse,turkoman,jinhong,datong,guoxia",
"namib desert horse,nooitgedacht,boerperd,basuto pony,dongola,fleuve,nangchen,riwoche,tibetan pony,spiti,zanskari,bhutia,manipuri pony,sumba,sandalwood pony,bali pony,timor pony,hokkaido pony|dosanko,kiso,misaki,taishu,tokara,yonaguni,miyako,noma,jeju horse,hucul,konik,zemaitukas,estonian native,tori,lokai,karabair,deliboz"]
]});
