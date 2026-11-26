# GiftHub

Το GiftHub ξεκινά στα Ελληνικά. Από την επάνω μπάρα μπορείς να αλλάξεις τη γλώσσα σε English. Η επιλογή γλώσσας, όπως και τα προφίλ, αποθηκεύεται μόνο στη συσκευή.

Το GiftHub κρατά τις ημερομηνίες γενεθλίων και προτείνει δώρα με βάση τα ενδιαφέροντα, τις σημειώσεις, τον προϋπολογισμό και τις προηγούμενες αγορές. Οι συγκεκριμένες ιδέες και τα ονόματα που γράφτηκαν στις σημειώσεις εμφανίζονται σε ξεχωριστή λίστα, ενώ οι σχετικές προτάσεις δώρων κατατάσσονται πρώτες.

Στις εγγενείς εκδόσεις, οι σημειώσεις και τα ενδιαφέροντα συγκρίνονται με τα ονόματα, τις κατηγορίες και τις ετικέτες των δώρων μέσω πολυγλωσσικών embeddings στη συσκευή. Η ομοιότητα καθορίζει την κατάταξη, με μικρή ενίσχυση για άμεσες αντιστοιχίες σημειώσεων· οι αγορές και ο προϋπολογισμός εξακολουθούν να επηρεάζουν τη σειρά. Τα δώρα πάνω από τον προϋπολογισμό παραμένουν διαθέσιμα, αλλά κατατάσσονται χαμηλότερα. Αν το μοντέλο δεν είναι διαθέσιμο, χρησιμοποιείται η προηγούμενη κατάταξη βάσει κανόνων. Δεν προβλέπονται τιμές ή χρόνος αγοράς.

## Εκτέλεση

```sh
npm install
npm start
```

Η βασική εφαρμογή λειτουργεί στο Expo Go. Για τη σημασιολογική κατάταξη δώρων, απαιτείται εγγενής δοκιμαστική έκδοση (το Expo Go δεν περιλαμβάνει το runtime embeddings):

```sh
npx expo install expo-dev-client
npx expo run:android
# ή npx expo run:ios
```

Η πρώτη χρήση κατεβάζει στη συσκευή ένα πολυγλωσσικό μοντέλο embeddings από το Software Mansion. Η εφαρμογή δεν στέλνει σημειώσεις ή προφίλ σε διακομιστή και έχει απενεργοποιημένη την ανώνυμη τηλεμετρία λήψης μοντέλων. Για web χρησιμοποίησε `npm run web`· εκεί παραμένουν διαθέσιμες οι βασικές προτάσεις. Οι δοκιμές εκτελούνται με `npm test`, ενώ το typecheck με `npm run typecheck`.

## Αναζήτηση και τιμές

Οι σύνδεσμοι στις προτάσεις ανοίγουν αναζήτηση στο Skroutz με ελληνικούς όρους. Τα προϊόντα και οι τιμές είναι ενδεικτικά δεδομένα και όχι πραγματικές καταχωρίσεις ή τρέχουσες προσφορές.

Στην οθόνη προτάσεων μπορείς επίσης να πληκτρολογήσεις δικούς σου όρους και να ανοίξεις ζωντανά αποτελέσματα προϊόντων ή ιδεών δώρων στην Google. Οι όροι στέλνονται στην Google μόνο όταν πατήσεις ένα από τα κουμπιά αναζήτησης· οι σημειώσεις και τα υπόλοιπα στοιχεία προφίλ δεν περιλαμβάνονται.

## Προεπισκοπήσεις δώρων

Οι προτάσεις εμφανίζουν εικόνες αναφοράς από το Wikimedia Commons, όχι απαραίτητα την ακριβή καταχώριση του Skroutz. Πάτησε το εικονίδιο πληροφοριών πάνω σε μια εικόνα για να ανοίξεις την πηγή και την άδειά της. Οι εικόνες φορτώνονται από το διαδίκτυο· αν δεν είναι διαθέσιμες, εμφανίζεται εικονίδιο κατηγορίας.

| Εικόνα | Δημιουργός | Άδεια | Πηγή |
|---|---|---|---|
| Pour-over coffee | Kim Sanso | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Manual_drip_(pour-over)_coffee.jpg) |
| Travel bag | dirk.olbertz | CC BY 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Travel_bag,_Portugal_-_2010-09-04.jpg) |
| Binoculars | U.S. Navy | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Navy_binoculars.jpg) |
| Mechanical keyboard | Thanasis Termitzoglou | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Mechanical_keyboard_example.jpg) |
| Reading lamp | Fortepan | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:School_desk,_parquet_floor,_reading_lamp,_kids_beds_Fortepan_62512.jpg) |
| Herb garden | Janar Raidla | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Click_%26_Grow_Smart_Garden_27.jpg) |
| Insulated bottle | Tikboodle | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Polar_Bottle%C2%AE_Insulated_Bottles.JPG) |
| Kitchen scale | Veganbaking.net | CC BY-SA 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Kitchen_Scale_(4108662942).jpg) |
| Record player | My Past | CC BY 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Philips_portable_record_player_5_(3535397925).jpg) |
| Vinyl | Evan-Amos | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:12in-Vinyl-LP-Record-Angle.jpg) |
| CD | Taras | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Compact_disc_album.jpg) |
| Running watch | Tristan Haskins | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Garmin_Forerunner_910XT.JPG) |
| Dog puzzle | Jessica1954 | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Dog_puzzle_for_mental_stimulation.jpg) |
| Photo printer | Arne List | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Selphy_7465.jpg) |

## Απόρρητο και πεδίο

Τα προφίλ, οι φωτογραφίες, οι σημειώσεις, τα ενδιαφέροντα, οι προϋπολογισμοί, οι αγορές και η γλώσσα αποθηκεύονται στο AsyncStorage της συσκευής. Δεν υπάρχει λογαριασμός, διακομιστής, συγχρονισμός ή analytics. Τα δεδομένα που συμπληρώνεις δεν αποστέλλονται πουθενά.

Η εφαρμογή έχει τρεις οθόνες: Άτομα, Προσθήκη ή επεξεργασία και Προτάσεις. Δεν υποστηρίζει ομαδικά δώρα, διαμοιρασμό πληρωμών, κοινές λίστες επιθυμιών, αγορές μέσα στην εφαρμογή, κοινωνικές λειτουργίες, συνομιλία ή επιπλέον οθόνες.

Η εμφάνιση ακολουθεί το ανοιχτό ή σκοτεινό θέμα της συσκευής και το μέγεθος κειμένου του συστήματος. Απαιτείται έλεγχος προσβασιμότητας και θεμάτων σε πραγματικές συσκευές πριν από δημοσίευση.